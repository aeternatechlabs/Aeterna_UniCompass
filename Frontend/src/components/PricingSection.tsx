import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { useState } from "react";
import type { ThemeMode } from "../types";

interface RazorpayOrderResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  limit: string;
  features: string[];
  buttonText: string;
  isPopular: boolean;
  isPremium: boolean;
}

interface PricingSectionProps {
  theme: ThemeMode;
}

export const PricingSection = ({ theme }: PricingSectionProps) => {
  const isDark = theme === "dark";
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  // Razorpay configuration - replace with your actual key
  const RAZORPAY_KEY_ID =
    import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_YourKeyHere";

  // Plans configuration
  const plans: Plan[] = [
    {
      name: "Free",
      price: "0",
      period: "/ month",
      description: "Explore and discover your study options",
      limit: "5 searches / day",
      features: [
        "3 AI Smart Match evaluations",
        "Basic country info & costs",
        "Standard Support",
      ],
      buttonText: "Get Started Free",
      isPopular: false,
      isPremium: false,
    },
    {
      name: "Pro",
      price: "499",
      period: "/ month",
      description: "Unlimited exploration with AI insights",
      limit: "Unlimited searches",
      features: [
        "30 AI Smart Match evaluations / mo",
        "Full cost comparison + FX rates",
        "Chat assistant (150 queries/day)",
        "Priority Support",
      ],
      buttonText: "Subscribe Pro",
      isPopular: true,
      isPremium: false,
    },
    {
      name: "Premium",
      price: "999",
      period: "",
      description: "Full guidance + human expertise",
      limit: "Unlimited searches",
      features: [
        "Unlimited AI Smart Matches",
        "1 Free 1-on-1 Advisor Session",
        "Export PDF reports",
        "Application season pass",
      ],
      buttonText: "Get Premium",
      isPopular: false,
      isPremium: true,
    },
  ];

  // Handle Rozarpay payment
  const handleRazorpayPayment = (plan: Plan) => {
    // Skip payment for Free plan
    if (plan.price === "0") {
      alert(
        `Welcome to ${plan.name} plan! You have access to 5 searches per day.`,
      );
      return;
    }

    setLoadingPlan(plan.name);

    // Lazily load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: plan.isPremium ? 99900 : 49900, // Amount in paise (₹999 or ₹499)
        currency: "INR",
        name: "Aeterna UniCompass",
        description: `${plan.name} Subscription`,
        image: "https://aeternaunicompass.com/favicon.svg",
        order_id: "", // TODO: Generate order ID from your backend
        handler: function (response: RazorpayOrderResponse) {
          // Payment success
          alert(`Payment successful! Order ID: ${response.razorpay_order_id}`);
          // TODO: Verify payment on your backend
          // Save subscription to your database
        },
        prefill: {
          // Prefill user information if available
          name: "",
          email: "",
          contact: "",
        },
        notes: {
          plan: plan.name,
          user_id: "user_id", // TODO: Get from auth context
        },
        theme: {
          color: plan.isPremium ? "#00303F" : "#dc551d",
        },
      };

      // @ts-expect-error - Razorpay types not available
      const rzp = new Razorpay(options);
      rzp.open();
    };
    script.onerror = () => {
      alert("Failed to load payment gateway. Please try again.");
      setLoadingPlan(null);
    };

    document.body.appendChild(script);
  };

  return (
    <section id="pricing" className="scroll-mt-24 py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold mb-4"
            style={{ color: isDark ? "#CAE4DB" : "#00303F" }}
          >
            Simple, Transparent Pricing
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg max-w-2xl mx-auto"
            style={{ color: isDark ? "#7A9D96" : "#5e7e78" }}
          >
            Choose the right pathway for your global education journey. No
            hidden fees, just clear value.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative flex flex-col p-8 rounded-3xl border-2 transition-all duration-300 ${
                plan.isPopular
                  ? "border-[#DCAE1D] shadow-xl scale-105 z-10"
                  : isDark
                    ? "border-[#00303F] bg-[#001c26]/50"
                    : "border-[#e5e7eb] bg-white"
              } ${plan.isPremium ? "bg-linear-to-br from-[#00303F] to-[#001c26] text-white border-[#DCAE1D]" : ""}`}
            >
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#DCAE1D] text-[#00303F] text-xs font-bold px-4 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}

              <div className="mb-8">
                <h3
                  className="text-xl font-bold mb-2"
                  style={{ color: plan.isPremium ? "#DCAE1D" : "#00303F" }}
                >
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1">
                  <span
                    className="text-5xl font-bold"
                    style={{ color: plan.isPremium ? "#DCAE1D" : "#00303F" }}
                  >
                    {plan.price}
                  </span>
                  {plan.period && plan.period !== "" && (
                    <span
                      className="text-sm"
                      style={{ color: plan.isPremium ? "#F3F4F6" : "#6b7280" }}
                    >
                      {plan.period}
                    </span>
                  )}
                </div>
                <p
                  className="mt-4 text-sm"
                  style={{ color: plan.isPremium ? "#E5E7EB" : "#6b7280" }}
                >
                  {plan.description}
                </p>
              </div>

              <div
                className={`mb-8 p-3 rounded-xl text-xs font-bold text-center ${
                  plan.isPremium
                    ? "bg-[#DCAE1D]/10 text-[#DCAE1D]"
                    : "bg-[#00303F]/5 text-[#00303F]"
                }`}
              >
                {plan.limit}
              </div>

              <ul className="grow space-y-4 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    {plan.isPremium ? (
                      <Check className="w-5 h-5 mt-0.5 shrink-0 text-[#DCAE1D]" />
                    ) : (
                      <Check className="w-5 h-5 mt-0.5 shrink-0 text-[#10b981]" />
                    )}
                    <span
                      className="text-sm"
                      style={{ color: plan.isPremium ? "#E5E7EB" : "#00303F" }}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleRazorpayPayment(plan)}
                disabled={loadingPlan === plan.name}
                className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  plan.isPopular
                    ? "bg-[#DCAE1D] text-[#00303F] hover:bg-[#c49a1a]"
                    : plan.isPremium
                      ? "bg-white text-[#00303F] hover:bg-[#DCAE1D]"
                      : "bg-[#00303F] text-white hover:bg-[#001c26] dark:bg-[#DCAE1D] dark:text-[#00303F]"
                } ${loadingPlan === plan.name ? "opacity-50 cursor-not-allowed" : "hover:scale-105"}`}
              >
                {loadingPlan === plan.name ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : plan.buttonText.includes("Subscribe") ? (
                  "Subscribe"
                ) : (
                  plan.buttonText
                )}
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
