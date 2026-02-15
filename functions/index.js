
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const twilio = require("twilio");

admin.initializeApp();

// Initialize Twilio Client
const accountSid = functions.config().twilio.sid;
const authToken = functions.config().twilio.token;
const client = twilio(accountSid, authToken);

const REGION = "us-central1";
const PROJECT_ID = process.env.GCLOUD_PROJECT;
const FUNCTIONS_URL = `https://${REGION}-${PROJECT_ID}.cloudfunctions.net`;

/**
 * Trigger: Provisioning Firm Phone Number
 */
exports.provisionFirmPhoneNumber = functions.firestore
  .document("firms/{firmId}")
  .onCreate(async (snap, context) => {
    const firmData = snap.data();
    const firmId = context.params.firmId;
    let areaCode = "813"; 

    try {
      const localNumbers = await client.availablePhoneNumbers("US").local.list({
        areaCode: areaCode,
        limit: 1,
      });

      if (!localNumbers || localNumbers.length === 0) {
        throw new Error("No numbers available.");
      }

      const numberToBuy = localNumbers[0];
      const incomingPhoneNumber = await client.incomingPhoneNumber.create({
        phoneNumber: numberToBuy.phoneNumber,
        voiceUrl: `${FUNCTIONS_URL}/handleIncomingCall`,
        voiceMethod: "POST",
        friendlyName: `PI Intake - ${firmData.name}`,
      });

      await admin.firestore().collection("firms").doc(firmId).update({
        twilioPhoneNumber: incomingPhoneNumber.phoneNumber,
        twilioSid: incomingPhoneNumber.sid,
        twilioConfigured: true,
        emailNotificationsEnabled: true // Default to ON
      });

    } catch (error) {
      console.error("Provisioning error:", error);
    }
  });

/**
 * Task 1: Handle Incoming Calls with IVR Logic
 */
exports.handleIncomingCall = functions.https.onRequest(async (req, res) => {
  const { To, From } = req.body;
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const response = new VoiceResponse();

  try {
    const firmsSnapshot = await admin.firestore()
      .collection("firms")
      .where("twilioPhoneNumber", "==", To)
      .limit(1)
      .get();

    if (firmsSnapshot.empty) {
      response.reject();
      res.type("text/xml").send(response.toString());
      return;
    }

    const firmDoc = firmsSnapshot.docs[0];
    const firmData = firmDoc.data();
    const firmId = firmDoc.id;

    // Start Interactive Greeting
    const gather = response.gather({
      numDigits: 1,
      action: `${FUNCTIONS_URL}/handleIvrChoice?firmId=${firmId}&leadPhone=${encodeURIComponent(From)}`,
      method: 'POST',
      timeout: 5
    });

    gather.say(`You have reached ${firmData.name}. We are currently helping other clients. 
      If you have a new case and want an immediate review link sent to your phone, Press 1. 
      Otherwise, Press 2 or stay on the line to leave a detailed message after the beep.`);

    // If no input, fallback to recording
    response.redirect(`${FUNCTIONS_URL}/handleIvrChoice?firmId=${firmId}&leadPhone=${encodeURIComponent(From)}&fallback=true`);

  } catch (error) {
    console.error("Incoming call error:", error);
    response.say("An error occurred. Please try again later.");
  }

  res.type("text/xml").send(response.toString());
});

/**
 * Handle IVR Selection
 */
exports.handleIvrChoice = functions.https.onRequest(async (req, res) => {
  const { Digits, firmId, leadPhone, fallback } = req.query;
  const { To } = req.body;
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const response = new VoiceResponse();

  try {
    const firmSnap = await admin.firestore().collection("firms").doc(firmId).get();
    const firmData = firmSnap.data();

    if (Digits === '1') {
      // Immediate SMS Review
      response.say("Sending you the link now. Please check your text messages.");
      
      const publicIntakeUrl = `${functions.config().app.url}/#/intake/${firmId}`;
      const messageBody = `Hello, this is ${firmData.name}. To begin reviewing your case now, please tell us what happened here: ${publicIntakeUrl}. (Reply STOP to opt out.)`;

      await client.messages.create({
        body: messageBody,
        from: To,
        to: leadPhone,
      });

      // Log the lead as 'SMS Sent'
      const leadId = Math.random().toString(36).substring(7);
      await admin.firestore().collection("leads").doc(leadId).set({
        firmId: firmId,
        timestamp: new Date().toISOString(),
        clientName: "Pending Caller",
        phone: leadPhone,
        status: "New",
        source: "IVR Choice 1",
        processingStatus: "completed",
        summary: "Sent automated intake link via IVR.",
        attachments: []
      });

      response.hangup();

    } else {
      // Option 2 or Fallback: Recording
      response.say("Please leave your name, phone number, and a brief description of what happened. Record after the beep.");
      response.record({
        action: `${FUNCTIONS_URL}/handleRecording?firmId=${firmId}&leadPhone=${encodeURIComponent(leadPhone)}&smsSent=${Digits === '1'}`,
        method: 'POST',
        maxLength: 60,
        playBeep: true
      });
    }
  } catch (error) {
    console.error("IVR choice error:", error);
  }

  res.type("text/xml").send(response.toString());
});

/**
 * Handle Voicemail Recording Completion
 */
exports.handleRecording = functions.https.onRequest(async (req, res) => {
  const { RecordingUrl, To } = req.body;
  const { firmId, leadPhone, smsSent } = req.query;

  try {
    const vmId = Math.random().toString(36).substring(7);
    const vmData = {
      firmId,
      callerId: leadPhone,
      timestamp: new Date().toISOString(),
      recordingUrl: RecordingUrl,
      smsSent: smsSent === 'true',
      status: 'new'
    };

    await admin.firestore().collection("voicemails").doc(vmId).set(vmData);

    // Notify Attorney if enabled
    const firmSnap = await admin.firestore().collection("firms").doc(firmId).get();
    const firmData = firmSnap.data();

    if (firmData.emailNotificationsEnabled) {
      console.log(`[EMAIL NOTIFICATION TRIGGERED] New Voicemail from ${leadPhone} for firm ${firmData.name}. URL: ${RecordingUrl}`);
      // In production: Integrate with SendGrid or Mailgun here.
    }

  } catch (error) {
    console.error("Recording webhook error:", error);
  }

  res.status(200).send("OK");
});
