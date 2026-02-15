
export const stripeService = {
  redirectToCheckout: async (firmId: string, email?: string) => {
    console.log("Redirecting to Stripe Checkout for firm:", firmId);
    
    try {
      // Task 1: Fetch from standardized /api/ route
      const response = await fetch('/api/create-checkout-session', { 
        method: 'POST', 
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ firmId, email }) 
      });

      const session = await response.json();
      
      if (session.error) {
        throw new Error(session.error);
      }
      
      if (!session.url) {
        throw new Error("No checkout URL returned from server.");
      }

      window.location.href = session.url;
    } catch (error) {
      console.error("Stripe Checkout Error:", error);
      throw error;
    }
  },

  redirectToCustomerPortal: async (firmId: string) => {
    console.log("Redirecting to Stripe Customer Portal for firm:", firmId);
    
    try {
      // Task 1: Fetch from standardized /api/ route
      const response = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ firmId })
      });

      const session = await response.json();

      if (session.error) {
        throw new Error(session.error);
      }

      window.location.href = session.url;
    } catch (error) {
      console.error("Stripe Portal Error:", error);
      throw error;
    }
  }
};
