"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiSearch, FiUsers } from "react-icons/fi";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DashboardLayout,
  EmptyState,
  Input,
  LoadingSkeleton,
  PageContainer,
  Table,
  Td,
  Th,
  Button,
} from "../../components";

type CandidateStatus = "Active" | "Inactive";

type Candidate = {
  id: string;
  name: string;
  email: string;
  upcomingMeetings: number;
  attendance: number;
  status: CandidateStatus;
  avatar: string;
};

const candidates: Candidate[] = [
  {
    id: "cand-001",
    name: "Aarav Mehta",
    email: "aarav.m@example.com",
    upcomingMeetings: 3,
    attendance: 94,
    status: "Active",
    avatar: "AM",
  },
  {
    id: "cand-002",
    name: "Nisha Iyer",
    email: "nisha.i@example.com",
    upcomingMeetings: 1,
    attendance: 88,
    status: "Active",
    avatar: "NI",
  },
  {
    id: "cand-003",
    name: "Riya Kapoor",
    email: "riya.k@example.com",
    upcomingMeetings: 0,
    attendance: 72,
    status: "Inactive",
    avatar: "RK",
  },
  {
    id: "cand-004",
    name: "Kabir Sen",
    email: "kabir.s@example.com",
    upcomingMeetings: 2,
    attendance: 91,
    status: "Active",
    avatar: "KS",
  },
  {
    id: "cand-005",
    name: "Sara Thomas",
    email: "sara.t@example.com",
    upcomingMeetings: 1,
    attendance: 83,
    status: "Inactive",
    avatar: "ST",
  },
];

const PAGE_SIZE = 4;

export default function CandidatesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | CandidateStatus>("All");
  const [page, setPage] = useState(1);
  const [isLoading] = useState(false);

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((candidate) => {
      const matchesSearch =
        !q ||
        candidate.name.toLowerCase().includes(q) ||
        candidate.email.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || candidate.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCandidates.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredCandidates.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <DashboardLayout>
      <PageContainer
        title="Candidates"
        description="Track candidate performance, engagement, and attendance quality."
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <CardTitle>Candidates Directory</CardTitle>
              <CardDescription>
                Search and filter candidates with responsive controls.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="relative">
                <Input
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pr-9"
                />
                <FiSearch className="pointer-events-none absolute right-3 top-3 text-(--muted-fg)" />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as "All" | CandidateStatus);
                  setPage(1);
                }}
                className="h-10 w-full rounded-xl border border-(--border) bg-(--card) px-3 text-sm shadow-sm shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
                aria-label="Filter by status"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Candidate List</CardTitle>
              <CardDescription>
                Showing {paginated.length} of {filteredCandidates.length} candidates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  <LoadingSkeleton className="h-12 w-full" />
                  <LoadingSkeleton className="h-12 w-full" />
                  <LoadingSkeleton className="h-12 w-full" />
                </div>
              ) : paginated.length === 0 ? (
                <EmptyState
                  title="No candidates found"
                  description="Try adjusting search or status filters."
                  icon={<FiUsers />}
                />
              ) : (
                <Table>
                  <thead>
                    <tr>
                      <Th>Candidate</Th>
                      <Th>Email</Th>
                      <Th>Upcoming Meetings</Th>
                      <Th>Attendance</Th>
                      <Th>Status</Th>
                      <Th>Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((candidate) => (
                      <tr
                        key={candidate.id}
                        className="transition-colors hover:bg-slate-900/3 dark:hover:bg-white/5"
                      >
                        <Td>
                          <div className="flex items-center gap-3">
                            <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-(--muted) text-xs font-semibold text-(--muted-fg)">
                              {candidate.avatar}
                            </div>
                            <p className="font-medium">{candidate.name}</p>
                          </div>
                        </Td>
                        <Td>{candidate.email}</Td>
                        <Td>{candidate.upcomingMeetings}</Td>
                        <Td>{candidate.attendance}%</Td>
                        <Td>
                          <Badge
                            variant={
                              candidate.status === "Active" ? "success" : "danger"
                            }
                          >
                            {candidate.status}
                          </Badge>
                        </Td>
                        <Td>
                          <Link href={`/candidates/${candidate.id}`}>
                            <Button variant="secondary" size="sm">
                              View
                            </Button>
                          </Link>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-(--border) bg-(--card) p-4 shadow-sm shadow-black/5 sm:flex-row">
            <p className="text-sm text-(--muted-fg)">
              Page {safePage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </motion.div>
      </PageContainer>
    </DashboardLayout>
  );
}
