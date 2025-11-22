import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Phone,
  MessageSquare,
  ShieldCheck,
  Clock,
  Database,
  TrendingUp,
  Check,
} from "lucide-react"

const features = [
  {
    icon: Phone,
    title: "Capture Every Lead",
    description:
      "Automatically respond to missed calls within seconds, so you never lose a potential client.",
  },
  {
    icon: ShieldCheck,
    title: "Spam Filtering",
    description:
      "Advanced AI filters out robocalls and spam, so you only deal with real prospects.",
  },
  {
    icon: MessageSquare,
    title: "Personalized SMS",
    description:
      "Send custom branded messages with your name, business, and booking link.",
  },
  {
    icon: Clock,
    title: "24/7 Automation",
    description:
      "Works around the clock with different messages for business hours and after hours.",
  },
  {
    icon: Database,
    title: "CRM Integration",
    description:
      "Automatically sync leads to HubSpot, Salesforce, GoHighLevel, or Google Sheets.",
  },
  {
    icon: TrendingUp,
    title: "Analytics Dashboard",
    description:
      "Track your response rates, lead quality, and ROI with detailed reports.",
  },
]

const plans = [
  {
    name: "Basic",
    price: 29,
    features: [
      "1 phone number",
      "Up to 100 SMS/month",
      "Basic spam filtering",
      "1 CRM integration",
      "Email support",
    ],
  },
  {
    name: "Pro",
    price: 79,
    popular: true,
    features: [
      "Up to 3 phone numbers",
      "Up to 500 SMS/month",
      "Advanced spam filtering",
      "All CRM integrations",
      "Custom SMS templates",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: 199,
    features: [
      "Unlimited phone numbers",
      "Unlimited SMS",
      "White-glove setup",
      "Dedicated account manager",
      "API access",
      "Custom integrations",
    ],
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Phone className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">LeadCapture</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Never Miss a Lead
            <br />
            <span className="text-blue-600">From Missed Calls</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Automatically capture leads from missed calls with personalized SMS
            responses. Filter out spam, sync to your CRM, and close more deals.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="h-12 px-8">
                Start Free Trial
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="h-12 px-8">
              Watch Demo
            </Button>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            No credit card required. 14-day free trial.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need to Capture More Leads
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Built specifically for real estate agents who are too busy showing
              properties to answer every call.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-xl border border-gray-200 hover:border-blue-500 transition-colors"
              >
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-gray-600">
              Set up in 5 minutes, capture leads automatically
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Connect Your Phone",
                description:
                  "Link your business phone number and connect your Twilio account.",
              },
              {
                step: "2",
                title: "Customize Messages",
                description:
                  "Create personalized SMS templates with your branding and booking link.",
              },
              {
                step: "3",
                title: "Start Capturing Leads",
                description:
                  "Every missed call gets an instant response. Spam gets filtered out.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="h-16 w-16 rounded-full bg-blue-600 text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-gray-600">
              Choose the plan that fits your business
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`p-8 rounded-xl border-2 ${
                  plan.popular
                    ? "border-blue-500 relative"
                    : "border-gray-200"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-gray-900">
                    ${plan.price}
                  </span>
                  <span className="text-gray-500">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2">
                      <Check className="h-5 w-5 text-green-500" />
                      <span className="text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                  >
                    Get Started
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Capture More Leads?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join hundreds of real estate agents who are closing more deals with
            automated lead capture.
          </p>
          <Link href="/signup">
            <Button
              size="lg"
              variant="secondary"
              className="h-12 px-8 bg-white text-blue-600 hover:bg-gray-100"
            >
              Start Your Free Trial
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Phone className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">LeadCapture</span>
            </div>
            <div className="flex gap-6 text-gray-600">
              <Link href="/terms" className="hover:text-gray-900">
                Terms of Service
              </Link>
              <Link href="/privacy" className="hover:text-gray-900">
                Privacy Policy
              </Link>
              <a href="mailto:support@leadcapture.com" className="hover:text-gray-900">
                Contact
              </a>
            </div>
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} LeadCapture. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
