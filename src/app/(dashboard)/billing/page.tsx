"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Check, CreditCard, Download } from "lucide-react"
import { format } from "date-fns"

interface Billing {
  id: string
  plan: string
  smsCountThisMonth: number
  totalCostThisMonth: number
  billingCycleStart: string
  billingCycleEnd: string
}

interface Invoice {
  id: string
  invoiceDate: string
  amount: number
  status: string
  pdfUrl: string | null
}

const PLANS = [
  {
    id: "basic",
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
    id: "pro",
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
    id: "enterprise",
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

export default function BillingPage() {
  const [billing, setBilling] = useState<Billing | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBillingInfo()
  }, [])

  const fetchBillingInfo = async () => {
    try {
      const response = await fetch("/api/billing/usage")
      const data = await response.json()
      setBilling(data.billing)
      setInvoices(data.invoices || [])
    } catch (error) {
      console.error("Failed to fetch billing info:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpgrade = async (planId: string) => {
    // In production, this would integrate with Stripe Checkout
    alert(`Upgrading to ${planId} plan. This would open Stripe Checkout in production.`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your subscription and view usage
        </p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>Your subscription details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold capitalize">
                  {billing?.plan || "Basic"}
                </span>
                <Badge variant="success">Active</Badge>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Billing cycle:{" "}
                {billing?.billingCycleStart &&
                  format(new Date(billing.billingCycleStart), "MMM d")}
                {" - "}
                {billing?.billingCycleEnd &&
                  format(new Date(billing.billingCycleEnd), "MMM d, yyyy")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">
                ${PLANS.find((p) => p.id === billing?.plan)?.price || 29}
                <span className="text-sm font-normal text-gray-500">/mo</span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage This Month */}
      <Card>
        <CardHeader>
          <CardTitle>Usage This Month</CardTitle>
          <CardDescription>Track your SMS usage and costs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500">SMS Sent</p>
              <p className="text-2xl font-bold">{billing?.smsCountThisMonth || 0}</p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500">Cost per SMS</p>
              <p className="text-2xl font-bold">$0.0075</p>
            </div>
            <div className="p-4 rounded-lg bg-gray-50">
              <p className="text-sm text-gray-500">Total SMS Cost</p>
              <p className="text-2xl font-bold">
                ${(billing?.totalCostThisMonth || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription>Manage your payment details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-16 bg-gray-100 rounded flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-gray-400" />
              </div>
              <div>
                <p className="font-medium">**** **** **** 4242</p>
                <p className="text-sm text-gray-500">Expires 12/25</p>
              </div>
            </div>
            <Button variant="outline">Update</Button>
          </div>
        </CardContent>
      </Card>

      {/* Plan Options */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Available Plans</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`relative ${
                plan.popular ? "border-blue-500 border-2" : ""
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge>Most Popular</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-3xl font-bold text-gray-900">
                    ${plan.price}
                  </span>
                  <span className="text-gray-500">/month</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={billing?.plan === plan.id ? "outline" : "default"}
                  disabled={billing?.plan === plan.id}
                  onClick={() => handleUpgrade(plan.id)}
                >
                  {billing?.plan === plan.id ? "Current Plan" : "Upgrade"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Invoice History */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice History</CardTitle>
          <CardDescription>View and download past invoices</CardDescription>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No invoices yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      {format(new Date(invoice.invoiceDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>${invoice.amount.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invoice.status === "paid"
                            ? "success"
                            : invoice.status === "pending"
                            ? "warning"
                            : "destructive"
                        }
                      >
                        {invoice.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {invoice.pdfUrl && (
                        <a href={invoice.pdfUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
