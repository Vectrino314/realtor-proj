"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, Download, ChevronLeft, ChevronRight, MoreHorizontal, Phone, Ban, RefreshCw } from "lucide-react"
import { format } from "date-fns"

interface Call {
  id: string
  callerPhone: string
  callerName: string | null
  callTimestamp: string
  isSpam: boolean | null
  spamReason: string | null
  lineType: string | null
  smsSent: boolean
  smsDeliveryStatus: string | null
  crmSynced: boolean
}

interface CallsResponse {
  calls: Call[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function CallHistoryPage() {
  const [calls, setCalls] = useState<Call[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const fetchCalls = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      })
      if (search) params.set("search", search)
      if (statusFilter !== "all") params.set("status", statusFilter)
      if (dateFrom) params.set("dateFrom", dateFrom)
      if (dateTo) params.set("dateTo", dateTo)

      const response = await fetch(`/api/calls?${params}`)
      const data: CallsResponse = await response.json()
      setCalls(data.calls)
      setTotal(data.total)
      setTotalPages(data.totalPages)
    } catch (error) {
      console.error("Failed to fetch calls:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCalls()
  }, [page, statusFilter, dateFrom, dateTo])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchCalls()
  }

  const handleExport = async () => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (statusFilter !== "all") params.set("status", statusFilter)
    if (dateFrom) params.set("dateFrom", dateFrom)
    if (dateTo) params.set("dateTo", dateTo)

    window.location.href = `/api/calls/export?${params}`
  }

  const markAsSpam = async (callId: string) => {
    await fetch(`/api/calls/${callId}/mark-spam`, { method: "PUT" })
    fetchCalls()
  }

  const retrySms = async (callId: string) => {
    await fetch(`/api/calls/${callId}/retry-sms`, { method: "POST" })
    fetchCalls()
  }

  const getStatusBadge = (call: Call) => {
    if (call.isSpam) {
      return <Badge variant="destructive">Spam Blocked</Badge>
    }
    if (call.smsSent) {
      if (call.smsDeliveryStatus === "delivered") {
        return <Badge variant="success">Delivered</Badge>
      }
      if (call.smsDeliveryStatus === "failed") {
        return <Badge variant="destructive">Failed</Badge>
      }
      return <Badge variant="default">Sent</Badge>
    }
    return <Badge variant="secondary">Pending</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Call History</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage all missed calls
          </p>
        </div>
        <Button onClick={handleExport} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Search and filter your call history</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by phone number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-40"
            >
              <option value="all">All Status</option>
              <option value="spam">Spam Blocked</option>
              <option value="sent">SMS Sent</option>
              <option value="delivered">Delivered</option>
              <option value="failed">Failed</option>
            </Select>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-40"
              placeholder="From date"
            />
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-40"
              placeholder="To date"
            />
            <Button type="submit">Apply</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : calls.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Phone className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="font-medium">No calls found</p>
              <p className="text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date/Time</TableHead>
                    <TableHead>Caller</TableHead>
                    <TableHead>Line Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>CRM</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calls.map((call) => (
                    <TableRow key={call.id}>
                      <TableCell>
                        <div className="text-sm">
                          {format(new Date(call.callTimestamp), "MMM d, yyyy")}
                        </div>
                        <div className="text-xs text-gray-500">
                          {format(new Date(call.callTimestamp), "h:mm a")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{call.callerPhone}</div>
                        {call.callerName && (
                          <div className="text-xs text-gray-500">
                            {call.callerName}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {call.lineType && (
                          <Badge variant="outline" className="capitalize">
                            {call.lineType}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{getStatusBadge(call)}</TableCell>
                      <TableCell>
                        {call.crmSynced ? (
                          <Badge variant="success">Synced</Badge>
                        ) : (
                          <Badge variant="secondary">-</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {!call.isSpam && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsSpam(call.id)}
                              title="Mark as spam"
                            >
                              <Ban className="h-4 w-4" />
                            </Button>
                          )}
                          {!call.smsSent && !call.isSpam && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => retrySms(call.id)}
                              title="Retry SMS"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-4 border-t">
                <div className="text-sm text-gray-500">
                  Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, total)} of{" "}
                  {total} results
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-gray-500">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
