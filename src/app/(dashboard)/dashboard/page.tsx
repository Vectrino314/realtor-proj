import { prisma } from "@/lib/db"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Phone, ShieldCheck, MessageSquare, TrendingUp, Settings, FileText, TestTube } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import type { Call } from "@/types"

async function getDashboardStats(userId: string): Promise<{
  totalCalls: number
  leadsCaptures: number
  spamBlocked: number
  responseRate: number
  recentCalls: Call[]
}> {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [totalCalls, leadsCaptures, spamBlocked, recentCalls] = await Promise.all([
    prisma.call.count({
      where: {
        userId,
        callTimestamp: { gte: startOfMonth },
      },
    }),
    prisma.call.count({
      where: {
        userId,
        callTimestamp: { gte: startOfMonth },
        isSpam: false,
        smsSent: true,
      },
    }),
    prisma.call.count({
      where: {
        userId,
        callTimestamp: { gte: startOfMonth },
        isSpam: true,
      },
    }),
    prisma.call.findMany({
      where: { userId },
      orderBy: { callTimestamp: "desc" },
      take: 10,
    }),
  ])

  const responseRate = totalCalls > 0 ? Math.round((leadsCaptures / totalCalls) * 100) : 0

  return {
    totalCalls,
    leadsCaptures,
    spamBlocked,
    responseRate,
    recentCalls,
  }
}

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const stats = await getDashboardStats(user.id)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user.fullName.split(" ")[0]}!
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Here&apos;s what&apos;s happening with your missed call automation
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Missed Calls</CardTitle>
            <Phone className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCalls}</div>
            <p className="text-xs text-gray-500">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Captured</CardTitle>
            <MessageSquare className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.leadsCaptures}</div>
            <p className="text-xs text-gray-500">SMS responses sent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Spam Blocked</CardTitle>
            <ShieldCheck className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.spamBlocked}</div>
            <p className="text-xs text-gray-500">Robocalls filtered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.responseRate}%</div>
            <p className="text-xs text-gray-500">Of legitimate calls</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/settings">
          <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
            <CardHeader>
              <Settings className="h-8 w-8 text-blue-500 mb-2" />
              <CardTitle className="text-lg">Settings</CardTitle>
              <CardDescription>Configure your automation</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/calls">
          <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
            <CardHeader>
              <FileText className="h-8 w-8 text-green-500 mb-2" />
              <CardTitle className="text-lg">View Reports</CardTitle>
              <CardDescription>See your call history</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
          <CardHeader>
            <TestTube className="h-8 w-8 text-purple-500 mb-2" />
            <CardTitle className="text-lg">Test SMS</CardTitle>
            <CardDescription>Send a test message</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Last 10 missed calls</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.recentCalls.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Phone className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No missed calls yet</p>
              <p className="text-sm">
                When you receive missed calls, they&apos;ll appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.recentCalls.map((call) => (
                <div
                  key={call.id}
                  className="flex items-center justify-between py-3 border-b last:border-0"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        call.isSpam
                          ? "bg-red-100 text-red-600"
                          : call.smsSent
                          ? "bg-green-100 text-green-600"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {call.callerName || call.callerPhone}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(call.callTimestamp), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {call.isSpam ? (
                      <Badge variant="destructive">Spam</Badge>
                    ) : call.smsSent ? (
                      <Badge variant="success">SMS Sent</Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                    {call.lineType && (
                      <Badge variant="outline" className="capitalize">
                        {call.lineType}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {stats.recentCalls.length > 0 && (
            <div className="mt-4 text-center">
              <Link href="/calls">
                <Button variant="outline">View All Calls</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
