"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ClaimRecord } from "@/lib/cases";
import { ClaimDetailDrawer } from "./claim-detail-drawer";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

interface WorkQueueTableProps {
  initialClaims: ClaimRecord[];
}

export function WorkQueueTable({ initialClaims }: WorkQueueTableProps) {
  const [claims, setClaims] = useState<ClaimRecord[]>(initialClaims);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [sortField, setSortField] = useState<"billedNumber" | "probabilityNumber" | "id">("billedNumber");
  const [sortAsc, setSortAsc] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedClaim, setSelectedClaim] = useState<ClaimRecord | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const pageSize = 10;

  // Filter categories
  const categories = useMemo(() => {
    const set = new Set(claims.map((c) => c.category));
    return ["All", ...Array.from(set)];
  }, [claims]);

  // Filtered and sorted claims
  const filteredClaims = useMemo(() => {
    return claims
      .filter((c) => {
        const matchesSearch =
          c.id.toLowerCase().includes(search.toLowerCase()) ||
          c.patient.toLowerCase().includes(search.toLowerCase()) ||
          c.payer.toLowerCase().includes(search.toLowerCase()) ||
          c.carcCode.toLowerCase().includes(search.toLowerCase()) ||
          c.remedy.toLowerCase().includes(search.toLowerCase());

        const matchesCat = selectedCategory === "All" || c.category === selectedCategory;
        const matchesPri = selectedPriority === "All" || c.priority === selectedPriority;

        return matchesSearch && matchesCat && matchesPri;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortField === "billedNumber") diff = a.billedNumber - b.billedNumber;
        else if (sortField === "probabilityNumber") diff = a.probabilityNumber - b.probabilityNumber;
        else diff = a.id.localeCompare(b.id);
        return sortAsc ? diff : -diff;
      });
  }, [claims, search, selectedCategory, selectedPriority, sortField, sortAsc]);

  const totalPages = Math.ceil(filteredClaims.length / pageSize) || 1;
  const paginatedClaims = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredClaims.slice(start, start + pageSize);
  }, [filteredClaims, currentPage]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(new Set(paginatedClaims.map((c) => c.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSort = (field: "billedNumber" | "probabilityNumber" | "id") => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const handleStatusChange = (claimId: string, newStatus: ClaimRecord["status"]) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === claimId ? { ...c, status: newStatus } : c))
    );
    if (selectedClaim && selectedClaim.id === claimId) {
      setSelectedClaim({ ...selectedClaim, status: newStatus });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0.96, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-xl border border-[#1E293B] hover:border-white/45 bg-[#0B1220] shadow-xl overflow-hidden font-sans transition-all"
    >
      {/* Table Toolbar */}
      <div className="p-4 bg-[#070B13] border-b border-[#1E293B] flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#A7B4C7] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search claims by ID, patient, payer, CARC code..."
            className="w-full bg-[#101827] border border-[#1E293B] rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-[#718096] focus:outline-none focus:border-white/70 transition-colors font-mono"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 bg-[#101827] border border-[#1E293B] px-3 py-1.5 rounded-lg text-[#A7B4C7]">
            <Filter className="w-3.5 h-3.5 text-[#20D9B7]" />
            <span>Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-white focus:outline-none cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-[#0B1220] text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#101827] border border-[#1E293B] px-3 py-1.5 rounded-lg text-[#A7B4C7]">
            <span>Priority:</span>
            <select
              value={selectedPriority}
              onChange={(e) => {
                setSelectedPriority(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-white focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-[#0B1220]">All</option>
              <option value="URGENT" className="bg-[#0B1220]">URGENT</option>
              <option value="HIGH" className="bg-[#0B1220]">HIGH</option>
              <option value="MEDIUM" className="bg-[#0B1220]">MEDIUM</option>
              <option value="LOW" className="bg-[#0B1220]">LOW</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Horizontal Scroll Hint */}
      <div className="sm:hidden px-4 py-1.5 bg-[#080F1E] border-t border-[#1E293B] text-[10px] font-mono text-[#67E3F9] flex items-center justify-between">
        <span>Showing ID, Payer, CARC &amp; Category</span>
        <span>Swipe table → for $, Win% &amp; Action</span>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto border-t border-[#1E293B]">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="border-b border-[#1E293B] bg-[#101827]/70 text-[#A7B4C7] font-mono text-[10px] uppercase tracking-wider">
              <th className="py-2.5 px-2 w-8">
                <input
                  type="checkbox"
                  aria-label="Select all visible claims"
                  onChange={handleSelectAll}
                  checked={
                    paginatedClaims.length > 0 &&
                    paginatedClaims.every((c) => selectedIds.has(c.id))
                  }
                  className="rounded border-[#1E293B] bg-[#070B13] accent-[#20D9B7] cursor-pointer"
                />
              </th>
              <th
                onClick={() => handleSort("id")}
                className="py-2.5 px-2 cursor-pointer hover:text-white transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Claim ID</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-2.5 px-2 whitespace-nowrap">Payer</th>
              <th className="py-2.5 px-2 whitespace-nowrap">CARC</th>
              <th className="py-2.5 px-2 whitespace-nowrap">Category</th>
              <th
                onClick={() => handleSort("billedNumber")}
                className="py-2.5 px-2 cursor-pointer hover:text-white transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>Value</span>
                  <ArrowUpDown className="w-3 h-3 text-[#20D9B7]" />
                </div>
              </th>
              <th
                onClick={() => handleSort("probabilityNumber")}
                className="py-2.5 px-2 cursor-pointer hover:text-white transition-colors whitespace-nowrap"
              >
                <div className="flex items-center gap-1">
                  <span>P(win)</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-2.5 px-2 whitespace-nowrap">Priority</th>
              <th className="py-2.5 px-2 whitespace-nowrap">Status</th>
              <th className="py-2.5 px-2 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E293B]/70 font-mono">
            {paginatedClaims.map((claim) => {
              const isSelected = selectedIds.has(claim.id);
              return (
                <tr
                  key={claim.id}
                  onClick={() => setSelectedClaim(claim)}
                  className={`hover:bg-[#101827] cursor-pointer transition-colors ${
                    isSelected ? "bg-[#151F30]" : ""
                  }`}
                >
                  <td className="py-2.5 px-2" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      aria-label={`Select claim ${claim.id}`}
                      checked={isSelected}
                      onChange={() => toggleSelectRow(claim.id)}
                      className="rounded border-[#1E293B] bg-[#070B13] accent-[#20D9B7] cursor-pointer"
                    />
                  </td>
                  <td className="py-2.5 px-2 font-bold text-white whitespace-nowrap">
                    {claim.id}
                  </td>
                  <td className="py-2.5 px-2 font-sans text-slate-300 font-medium max-w-[120px] truncate" title={claim.payer}>
                    {claim.payer}
                  </td>
                  <td className="py-2.5 px-2 text-rose-400 font-bold whitespace-nowrap">
                    <span className="bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded text-[10.5px]">
                      {claim.carcCode}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-[#A7B4C7] font-sans text-[11px] leading-snug max-w-[145px]">
                    {claim.category}
                  </td>
                  <td className="py-2.5 px-2 text-white font-bold tabular-nums whitespace-nowrap">
                    {claim.billed}
                  </td>
                  <td className="py-2.5 px-2 text-[#20D9B7] font-bold tabular-nums whitespace-nowrap">
                    {claim.probability}
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <span
                      className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${
                        claim.priority === "URGENT"
                          ? "text-rose-400 bg-rose-500/10 border border-rose-500/20"
                          : claim.priority === "HIGH"
                          ? "text-amber-400 bg-amber-500/10 border border-amber-500/20"
                          : "text-sky-400 bg-sky-500/10 border border-sky-500/20"
                      }`}
                    >
                      {claim.priority}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <span className="text-[10px] text-slate-300 bg-[#101827] border border-[#1E293B] px-1.5 py-0.5 rounded">
                      {claim.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClaim(claim);
                      }}
                      className="px-2 py-1 rounded-md bg-[#101827] hover:bg-[#151F30] border border-[#1E293B] hover:border-white/50 text-[#20D9B7] text-[11px] font-semibold inline-flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <span>Review</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {paginatedClaims.length === 0 && (
              <tr>
                <td colSpan={10} className="py-12 text-center text-[#718096] font-mono">
                  No claims found matching current search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer (Right-padded to stay completely clear of the floating PavON FAB) */}
      <div className="p-4 pr-20 sm:pr-24 bg-[#070B13] border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#A7B4C7]">
        <div>
          Showing{" "}
          <strong className="text-white">
            {filteredClaims.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
          </strong>{" "}
          to{" "}
          <strong className="text-white">
            {Math.min(currentPage * pageSize, filteredClaims.length)}
          </strong>{" "}
          of <strong className="text-white">{filteredClaims.length}</strong> claims
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-[#1E293B] bg-[#101827] hover:bg-[#151F30] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-slate-300">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg border border-[#1E293B] bg-[#101827] hover:bg-[#151F30] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Slide-out Claim Detail Drawer */}
      <ClaimDetailDrawer
        claim={selectedClaim}
        onClose={() => setSelectedClaim(null)}
        onStatusChange={handleStatusChange}
      />
    </motion.div>
  );
}
