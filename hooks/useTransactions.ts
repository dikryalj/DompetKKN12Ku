"use client";

import { useEffect, useState } from "react";
import { Transaction, TransactionType } from "@/types";
import { categoryIcons, defaultTransactions } from "@/lib/constants";
import { filterTransactionsByDateRange, wibDateToUTCRange } from "@/lib/calculations";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";


export function useTransactions() {
  // Jika Supabase dikonfigurasi, mulai dengan array kosong (hindari tabrakan ID dengan defaultTransactions).
  // defaultTransactions hanya dipakai saat offline / Supabase tidak terkonfigurasi.
  const [transactions, setTransactions] = useState<Transaction[]>(
    isSupabaseConfigured ? [] : defaultTransactions
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchTransactions = async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching transactions from Supabase:", error);
      } else if (data) {
        setTransactions(
          data.map((t: any) => ({
            id: t.id,
            title: t.title,
            category: t.category,
            type: t.type as TransactionType,
            amount: Number(t.amount),
            date: t.transaction_date
              ? new Date(t.transaction_date).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                })
              : "Hari ini",
            icon: t.icon || categoryIcons[t.category] || "ph-receipt",
            note: t.note || "",
            transaction_date: t.transaction_date,
            created_at: t.created_at,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch transactions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const addTransaction = async (newTrx: Omit<Transaction, "id" | "icon" | "date"> & { date?: string }) => {
    const icon = categoryIcons[newTrx.category] || "ph-receipt";
    const dateStr = newTrx.date || "Baru Saja";

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("transactions")
        .insert([
          {
            title: newTrx.title,
            category: newTrx.category,
            type: newTrx.type,
            amount: newTrx.amount,
            icon,
            note: newTrx.note || "",
          },
        ])
        .select()
        .single();

      if (error) {
        console.error("Error inserting transaction into Supabase:", error);
      } else if (data) {
        const created: Transaction = {
          id: data.id,
          title: data.title,
          category: data.category,
          type: data.type as TransactionType,
          amount: Number(data.amount),
          date: dateStr,
          icon: data.icon || icon,
          note: data.note || "",
          transaction_date: data.transaction_date || data.created_at,
          created_at: data.created_at,
        };
        setTransactions((prev) => [created, ...prev]);
        return created;
      }
    }

    // Local fallback
    const created: Transaction = {
      id: Date.now(),
      title: newTrx.title,
      category: newTrx.category,
      type: newTrx.type,
      amount: newTrx.amount,
      date: dateStr,
      icon,
      note: newTrx.note || "",
      created_at: new Date().toISOString(),
    };
    setTransactions((prev) => [created, ...prev]);
    return created;
  };

  const updateTransaction = async (id: number, updatedFields: Partial<Transaction>) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("transactions")
        .update({
          title: updatedFields.title,
          category: updatedFields.category,
          type: updatedFields.type,
          amount: updatedFields.amount,
          icon: updatedFields.category ? categoryIcons[updatedFields.category] : undefined,
          note: updatedFields.note,
        })
        .eq("id", id);

      if (error) {
        console.error("Error updating transaction in Supabase:", error);
      }
    }

    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const cat = updatedFields.category || t.category;
          return {
            ...t,
            ...updatedFields,
            icon: categoryIcons[cat] || t.icon,
          };
        }
        return t;
      })
    );
  };

  const deleteTransaction = async (id: number) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      if (error) {
        console.error("Error deleting transaction in Supabase:", error);
      }
    }

    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  /**
   * Fetch transactions filtered by a date range (WIB-aware).
   * Uses Supabase query when configured, falls back to local filter.
   * @param startDate 'YYYY-MM-DD'
   * @param endDate   'YYYY-MM-DD'
   * @returns filtered Transaction[]
   */
  const fetchTransactionsByRange = async (
    startDate: string,
    endDate: string
  ): Promise<Transaction[]> => {
    if (isSupabaseConfigured && supabase) {
      const { startISO, endISO } = wibDateToUTCRange(startDate, endDate);
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .gte("created_at", startISO)
        .lte("created_at", endISO)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching transactions by range:", error);
        // Fallback to local filter
        return filterTransactionsByDateRange(transactions, startDate, endDate);
      }

      return (data ?? []).map((t: any) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        type: t.type as TransactionType,
        amount: Number(t.amount),
        date: t.transaction_date
          ? new Date(t.transaction_date).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "short",
            })
          : "Hari ini",
        icon: t.icon || categoryIcons[t.category] || "ph-receipt",
        note: t.note || "",
        transaction_date: t.transaction_date,
        created_at: t.created_at,
      }));
    }

    // Offline fallback: filter local state
    return filterTransactionsByDateRange(transactions, startDate, endDate);
  };

  return {
    transactions,
    loading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refreshTransactions: fetchTransactions,
    fetchTransactionsByRange,
  };
}
