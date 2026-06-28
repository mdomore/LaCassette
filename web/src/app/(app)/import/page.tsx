"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { YOUTUBE_URL_REGEX } from "@/lib/youtube-url";

const ImportSchema = z.object({
  url: z
    .string()
    .url()
    .regex(
      YOUTUBE_URL_REGEX,
      "Must be a YouTube or YouTube Music URL"
    ),
});

export default function ImportPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [debugInfo, setDebugInfo] = useState<string>("");
  const [testResults, setTestResults] = useState<Record<string, unknown> | null>(null);

  const form = useForm<z.infer<typeof ImportSchema>>({
    resolver: zodResolver(ImportSchema),
    defaultValues: { url: "" },
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlFromParams = urlParams.get("url");
    if (urlFromParams) {
      form.setValue("url", urlFromParams);
    }
  }, [form]);

  const testAPI = async () => {
    try {
      const res = await fetch("/api/test");
      const data = await res.json();
      setDebugInfo(JSON.stringify(data, null, 2));
    } catch (error) {
      setDebugInfo(`Error: ${error}`);
    }
  };

  async function onSubmit(values: z.infer<typeof ImportSchema>) {
    setSubmitting(true);
    setDebugInfo("Starting import...");

    try {
      const res = await fetch("/api/import-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const { error } = await res.json();
        setDebugInfo(`Import failed: ${error}`);
        form.setError("url", { message: error || "Import failed" });
        return;
      }

      setDebugInfo("Import successful! Redirecting...");
      router.push("/library");
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Network error";
      setDebugInfo(`Error: ${errorMsg}`);
      form.setError("url", { message: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Import from YouTube / YouTube Music</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>YouTube or YouTube Music URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://music.youtube.com/watch?v=..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Importing..." : "Import"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/library">Bibliothèque</Link>
                </Button>
              </div>
            </form>
          </Form>

          <div className="mt-6 space-y-2">
            <div className="flex gap-2 flex-wrap">
              <Button onClick={testAPI} variant="outline" size="sm">
                Test API
              </Button>
              <Button onClick={async () => {
                try {
                  const res = await fetch("/api/env-check");
                  const data = await res.json();
                  setDebugInfo(JSON.stringify(data, null, 2));
                } catch (error) {
                  setDebugInfo(`Error: ${error}`);
                }
              }} variant="outline" size="sm">
                Check Storage
              </Button>
              <Button onClick={async () => {
                try {
                  const testUrl = form.getValues("url");
                  if (!testUrl) {
                    setDebugInfo("Please enter a YouTube or YouTube Music URL first");
                    return;
                  }
                  setDebugInfo("Testing both systems...");
                  setTestResults(null);
                  const res = await fetch("/api/test-systems", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: testUrl }),
                  });
                  const data = await res.json();
                  setDebugInfo(JSON.stringify(data, null, 2));
                  setTestResults(data);
                } catch (error) {
                  setDebugInfo(`Error: ${error}`);
                  setTestResults(null);
                }
              }} variant="outline" size="sm">
                Test Both Systems
              </Button>
            </div>
            {debugInfo && (
              <div className="mt-4 p-3 bg-gray-100 rounded text-sm font-mono">
                <pre className="whitespace-pre-wrap">{debugInfo}</pre>
              </div>
            )}

            {testResults && testResults.success && (
              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold">Test Report</h3>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Overall Results</h4>
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{testResults.overallStats.total}</div>
                      <div className="text-blue-700">Total Systems</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{testResults.overallStats.passed}</div>
                      <div className="text-green-700">Passed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{testResults.overallStats.failed}</div>
                      <div className="text-red-700">Failed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{testResults.overallStats.successRate}</div>
                      <div className="text-blue-700">Success Rate</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
