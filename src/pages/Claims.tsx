import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  MapPin,
  Search,
  Activity,
  PencilLine,
  User as UserIcon,
  LayoutDashboard,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/Navbar";
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

import {
  Sparkles,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  LinkIcon,
  FileText,
  Library,
} from "lucide-react";

function ClaimsPage() {
  const { token, user } = useAuth();
  const [description, setDescription] = useState("");
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [platformId, setPlatformId] = useState<string>("");
  const [severity, setSeverity] = useState<number | null>(null);
  const [reliability, setReliability] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:5000/platform/get_all_platforms")
      .then((res) => {
        setPlatforms(res.data);
      });
  }, []);

  const analyzeClaim = async () => {
    if (!description || !platformId) return;
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/claims/analyze", {
        claim_description: description,
        platform_id: platformId,
      });
      setSeverity(res.data.severity);
      setReliability(res.data.reliability);
    } finally {
      setLoading(false);
    }
  };

  const submitClaim = async () => {
    if (!token) return alert("Please log in first.");
    await axios.post(
      "http://localhost:5000/claims/add_claim",
      {
        claim_description: description,
        platform_id: platformId,
        severity,
        reliability,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Claim submitted.");
    setDescription("");
    setSeverity(null);
    setReliability(null);
  };

  return (
    <>
      {" "}
      <Navbar />
      <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
        {/* background flair */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

        <div className="w-full max-w-2xl relative z-10">
          <Card className="bg-gradient-card border border-border shadow-card rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
                  <Sparkles className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-3xl font-display">
                    Submit a Claim
                  </CardTitle>
                  <CardDescription>
                    Describe the claim and select the platform. We’ll analyze
                    severity & reliability.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Claim description */}
              <div className="space-y-2">
                <Label htmlFor="claim-desc" className="font-medium text-base">
                  Claim Description
                </Label>
                <Textarea
                  id="claim-desc"
                  placeholder="Describe the claim here…"
                  className="h-28 text-base"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Be specific and objective—include dates, sources, and key
                  facts if possible.
                </p>
              </div>

              {/* Platform */}
              <div className="space-y-2">
                <Label htmlFor="platform" className="font-medium text-base">
                  Platform
                </Label>
                <Select
                  value={platformId}
                  onValueChange={(v) => setPlatformId(v)}
                >
                  <SelectTrigger id="platform" className="h-12 text-base">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {platforms.map((p) => (
                      <SelectItem key={p.platform_id} value={p.platform_id}>
                        {p.platform_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={analyzeClaim}
                  disabled={loading || !description || !platformId}
                  className="h-12 text-lg font-display bg-gradient-news hover:opacity-90 transition-opacity shadow-glow"
                  type="button"
                >
                  {loading ? "Analyzing..." : "Analyze Claim"}
                </Button>

                <Button
                  onClick={submitClaim}
                  disabled={severity === null || reliability === null}
                  className="h-12 text-lg font-display bg-emerald-600 hover:bg-emerald-700 text-white"
                  type="button"
                  variant="default"
                >
                  Submit Claim
                </Button>
              </div>

              {/* Results */}
              {severity !== null && reliability !== null && (
                <div className="mt-2 rounded-xl border border-border p-4 bg-background/60">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {severity >= 7 && reliability >= 7 ? (
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      )}
                      <span className="font-semibold">Analysis</span>
                    </div>
                    <Badge
                      variant={
                        severity >= 7 && reliability >= 7
                          ? "destructive"
                          : "default"
                      }
                    >
                      {severity >= 7 && reliability >= 7
                        ? "Potential Crisis"
                        : "Low Risk"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-sm text-muted-foreground">Severity</p>
                      <p className="text-2xl font-bold">{severity}/10</p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-sm text-muted-foreground">
                        Reliability
                      </p>
                      <p className="text-2xl font-bold">{reliability}/10</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-muted-foreground">
                    {severity >= 7 && reliability >= 7
                      ? "⚠️ This may escalate into a crisis."
                      : "✅ This does not currently qualify as a crisis."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function ClaimsByLocationPage() {
  const [location, setLocation] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch ALL claims initially
  useEffect(() => {
    const fetchAllClaims = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          "http://localhost:5000/claims/get_all_claims"
        );
        setResults(res.data || []);
      } catch (err) {
        console.error(err);
        alert("Failed to load claims");
      }
      setLoading(false);
    };

    fetchAllClaims();
  }, []);

  const fetchClaims = async () => {
    if (!location.trim()) return; // ✅ Only filter when location entered
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/claims/get_claim_by_location/${location}`
      );
      setResults(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch claims");
    }
    setLoading(false);
  };

  return (
    <>
      {" "}
      <Navbar />
      <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
        {/* background flair */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

        <div className="w-full max-w-4xl relative z-10">
          <Card className="bg-gradient-card border border-border shadow-card rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
                  <MapPin className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl sm:text-3xl font-display">
                    Claims by Location
                  </CardTitle>
                  <CardDescription>
                    Search claims filtered by city or region.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Search bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  className="h-12 text-base"
                  placeholder="Enter location (e.g., Mumbai)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <Button
                  onClick={fetchClaims}
                  disabled={loading || !location.trim()}
                  className="h-12 text-lg font-display bg-gradient-news hover:opacity-90 transition-opacity shadow-glow"
                  type="button"
                >
                  <Search className="w-4 h-4 mr-2" />
                  {loading ? "Searching..." : "Search"}
                </Button>
              </div>

              {/* Results table */}
              {results.length > 0 && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40">
                        <TableHead>Description</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Reliability</TableHead>
                        <TableHead>User</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((item: any) => (
                        <TableRow key={item.claim_id}>
                          <TableCell className="align-top">
                            {item.claim_description}
                          </TableCell>

                          <TableCell className="align-top">
                            <div className="flex items-center gap-2">
                              {item.severity >= 7 ? (
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                              ) : (
                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                              )}
                              <Badge
                                variant={
                                  item.severity >= 7
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {item.severity}/10
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell className="align-top">
                            <Badge
                              variant={
                                item.reliability >= 7 ? "default" : "secondary"
                              }
                            >
                              {item.reliability}/10
                            </Badge>
                          </TableCell>

                          <TableCell className="align-top">
                            {item.user?.name || "Unknown"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Empty state */}
              {results.length === 0 && !loading && (
                <p className="text-sm text-muted-foreground">
                  No results yet — try searching for a location.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function CrisisPage() {
  const { user, token } = useAuth();
  const [crisisList, setCrisisList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCrisis = async () => {
      setLoading(true);
      try {
        const res = await axios.get("http://localhost:5000/crisis/get_crisis");
        setCrisisList(res.data || []);
      } catch (err) {
        console.error(err);
        alert("Failed to fetch crisis data");
      }
      setLoading(false);
    };

    fetchCrisis();
  }, []);

  const handleEdit = async (claim_id: string) => {
    if (!token) return alert("You must be logged in.");

    const newSeverity = prompt("Enter new severity (0-10):");
    const newReliability = prompt("Enter new reliability (0-10):");

    if (newSeverity === null || newReliability === null) return;

    try {
      await axios.post(
        "http://localhost:5000/moderator/post_moderator_updates_claim",
        {
          claim_id,
          severity: Number(newSeverity),
          reliability: Number(newReliability),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Claim updated!");
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("Update failed - You may not be a moderator.");
    }
  };
  console.log(crisisList);
  return (
    <>
      {" "}
      <Navbar />
      <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
        {/* background flair */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

        <div className="w-full max-w-5xl relative z-10">
          <Card className="bg-gradient-card border border-border shadow-card rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
                  <Activity className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl sm:text-3xl font-display">
                    Crisis Feed
                  </CardTitle>
                  <CardDescription>
                    Live list of high-signal claims and their risk scores.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              {loading && (
                <p className="text-sm text-muted-foreground px-1 py-2">
                  Loading...
                </p>
              )}

              {crisisList.length > 0 && (
                <div className="rounded-xl border border-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40">
                        <TableHead>Claim</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Reliability</TableHead>
                        <TableHead className="whitespace-nowrap">
                          User
                        </TableHead>
                        {user?.role !== "user" && <TableHead>Edit</TableHead>}
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {crisisList.map((c: any) => (
                        <TableRow key={c.claim_id}>
                          <TableCell className="align-top">
                            {c.claim?.claim_description || "—"}
                          </TableCell>

                          <TableCell className="align-top">
                            <div className="flex items-center gap-2">
                              {Number(c.claim?.severity) >= 7 ? (
                                <AlertTriangle className="w-4 h-4 text-amber-500" />
                              ) : (
                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                              )}
                              <Badge
                                variant={
                                  Number(c.claim?.severity) >= 7
                                    ? "destructive"
                                    : "secondary"
                                }
                              >
                                {c.claim?.severity ?? "—"}/10
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell className="align-top">
                            <Badge
                              variant={
                                Number(c.claim?.reliability) >= 7
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {c.claim?.reliability ?? "—"}/10
                            </Badge>
                          </TableCell>

                          <TableCell className="align-top">
                            <div className="flex items-center gap-2">
                              <UserIcon className="w-4 h-4 opacity-70" />
                              <span>{c.claim?.user?.name || "Unknown"}</span>
                            </div>
                          </TableCell>

                          {user?.role !== "user" && (
                            <TableCell className="align-top">
                              <Button
                                size="sm"
                                variant="secondary"
                                className="gap-2"
                                onClick={() => handleEdit(c.claim_id)}
                                type="button"
                              >
                                <PencilLine className="w-4 h-4" />
                                Edit
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {!loading && crisisList.length === 0 && (
                <p className="text-sm text-muted-foreground px-1 py-2">
                  No crises to show right now.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function DashboardPage() {
  const { user, token } = useAuth();
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchMyClaims = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await axios.get(
          "http://localhost:5000/claims/get_claim_by_user",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setClaims(res.data || []);
      } catch (err) {
        console.error(err);
        alert("Failed to load your claims");
      }
      setLoading(false);
    };

    fetchMyClaims();
  }, [token]);

  return (
    <>
      {" "}
      <Navbar />
      <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
        {/* background flair */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

        <div className="w-full max-w-5xl relative z-10">
          <Card className="bg-gradient-card border border-border shadow-card rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
                  <LayoutDashboard className="w-7 h-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl sm:text-3xl font-display">
                    Dashboard
                  </CardTitle>
                  <CardDescription>
                    View your profile and submitted claims.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* User Info */}
              {user && (
                <div className="border border-border rounded-xl bg-background/60 p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold">{user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    <strong>Location:</strong> {user.location || "Not set"}
                  </p>
                </div>
              )}

              {/* Welcome text */}
              {user && (
                <p className="text-lg font-display">
                  Welcome back,{" "}
                  <span className="font-semibold">{user.name}</span> 👋
                </p>
              )}

              {/* Loading */}
              {loading && (
                <p className="text-sm text-muted-foreground px-1 py-2">
                  Loading...
                </p>
              )}

              {/* Claims Table */}
              {claims.length > 0 ? (
                <div>
                  {" "}
                  <div className="bold text-xl mb-5">Your claims</div>
                  <div className="rounded-xl border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/40">
                          <TableHead>Description</TableHead>
                          <TableHead>Severity</TableHead>
                          <TableHead>Reliability</TableHead>
                          <TableHead>Category</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {claims.map((c: any) => (
                          <TableRow key={c.claim_id}>
                            <TableCell>{c.claim_description}</TableCell>

                            <TableCell>
                              <div className="flex items-center gap-2">
                                {Number(c.severity) >= 7 ? (
                                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                                ) : (
                                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                                )}
                                <Badge
                                  variant={
                                    Number(c.severity) >= 7
                                      ? "destructive"
                                      : "secondary"
                                  }
                                >
                                  {c.severity}/10
                                </Badge>
                              </div>
                            </TableCell>

                            <TableCell>
                              <Badge
                                variant={
                                  Number(c.reliability) >= 7
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {c.reliability}/10
                              </Badge>
                            </TableCell>

                            <TableCell className="capitalize">
                              {c.category || "—"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No claims submitted yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function ClaimsPageWithoutNav() {
  const { token } = useAuth();

  const [description, setDescription] = useState("");
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [platformId, setPlatformId] = useState<string>("");

  const [severity, setSeverity] = useState<number | null>(null);
  const [reliability, setReliability] = useState<number | null>(null);
  const [justification, setJustification] = useState<string | null>(null);
  const [sources, setSources] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios
      .get("http://localhost:5000/platform/get_all_platforms")
      .then((res) => setPlatforms(res.data))
      .catch(() => {});
  }, []);

  const analyzeClaim = async () => {
    if (!description || !platformId) return;
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/claims/analyze", {
        claim_description: description,
        platform_id: platformId,
      });

      setSeverity(res.data.severity ?? null);
      setReliability(res.data.reliability ?? null);
      setJustification(res.data.justification ?? null);
      setSources(Array.isArray(res.data.sources) ? res.data.sources : []);
    } catch (e) {
      // optionally surface a toast here
    } finally {
      setLoading(false);
    }
  };

  const submitClaim = async () => {
    if (!token) return alert("Please log in first.");
    await axios.post(
      "http://localhost:5000/claims/add_claim",
      {
        claim_description: description,
        platform_id: platformId,
        severity,
        reliability,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Claim submitted.");
    setDescription("");
    setSeverity(null);
    setReliability(null);
    setJustification(null);
    setSources([]);
  };

  // ----------- helpers -----------
  const prettifyKey = (k: string) =>
    k
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\b\w/g, (m) => m.toUpperCase());

  const renderSourceCard = (s: any, i: number) => {
    // Best-effort field picking while staying generic
    const title =
      s.title || s.headline || s.name || s.article_title || "Untitled Source";
    const publisher = s.publisher || s.source || s.outlet || s.organization;
    const url = s.url || s.link || s.href;
    const date = s.date || s.published_at || s.published || s.time;
    const confidence = s.confidence || s.score || s.weight;

    // Build a “details” list of any other fields to show elegantly
    const hiddenKeys = new Set([
      "title",
      "headline",
      "name",
      "article_title",
      "publisher",
      "source",
      "outlet",
      "organization",
      "url",
      "link",
      "href",
      "date",
      "published_at",
      "published",
      "time",
      "confidence",
      "score",
      "weight",
    ]);

    const kvPairs = Object.entries(s || {})
      .filter(([k]) => !hiddenKeys.has(k))
      .slice(0, 6); // keep it tidy

    return (
      <Card
        key={i}
        className="group border border-border rounded-xl bg-background/60 hover:bg-background transition-colors"
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-base font-semibold truncate">
                {title}
              </CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Library className="w-3.5 h-3.5" />
                <span className="truncate">
                  {publisher || "Unknown Publisher"}
                </span>
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {typeof confidence === "number" && (
                <Badge variant={confidence >= 0.7 ? "default" : "secondary"}>
                  Conf&nbsp;{Math.round(confidence * 100)}%
                </Badge>
              )}
              {date && (
                <Badge variant="secondary" className="whitespace-nowrap">
                  {String(date)}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {kvPairs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {kvPairs.map(([k, v], idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-border p-2 bg-card/40"
                >
                  <p className="text-xs text-muted-foreground">
                    {prettifyKey(k)}
                  </p>
                  <p className="text-sm break-words">
                    {typeof v === "string" || typeof v === "number"
                      ? String(v)
                      : JSON.stringify(v)}
                  </p>
                </div>
              ))}
            </div>
          )}

          {url && (
            <div className="pt-1">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                Visit Source
              </a>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      {/* background flair */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAuNSIgb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

      <div className="w-full max-w-3xl relative z-10">
        <Card className="bg-gradient-card border border-border shadow-card rounded-2xl">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-news flex items-center justify-center shadow-glow">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <div>
                <CardTitle className="text-3xl font-display">
                  Submit a Claim
                </CardTitle>
                <CardDescription>
                  Describe the claim and select the platform. We’ll analyze
                  severity & reliability, then show justification and sources.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Claim description */}
            <div className="space-y-2">
              <Label htmlFor="claim-desc" className="font-medium text-base">
                Claim Description
              </Label>
              <Textarea
                id="claim-desc"
                placeholder="Describe the claim here…"
                className="h-28 text-base"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Be specific and objective—include dates, sources, and key facts
                if possible.
              </p>
            </div>

            {/* Platform */}
            <div className="space-y-2">
              <Label htmlFor="platform" className="font-medium text-base">
                Platform
              </Label>
              <Select
                value={platformId}
                onValueChange={(v) => setPlatformId(v)}
              >
                <SelectTrigger id="platform" className="h-12 text-base">
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  {platforms.map((p) => (
                    <SelectItem key={p.platform_id} value={p.platform_id}>
                      {p.platform_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={analyzeClaim}
                disabled={loading || !description || !platformId}
                className="h-12 text-lg font-display bg-gradient-news hover:opacity-90 transition-opacity shadow-glow"
                type="button"
              >
                {loading ? "Analyzing..." : "Analyze Claim"}
              </Button>

              <Button
                onClick={submitClaim}
                disabled={severity === null || reliability === null}
                className="h-12 text-lg font-display bg-emerald-600 hover:bg-emerald-700 text-white"
                type="button"
                variant="default"
              >
                Submit Claim
              </Button>
            </div>

            {/* Results */}
            {(severity !== null ||
              reliability !== null ||
              justification ||
              (sources && sources.length > 0)) && (
              <div className="space-y-6">
                {/* Scores */}
                {(severity !== null || reliability !== null) && (
                  <div className="rounded-xl border border-border p-4 bg-background/60">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {Number(severity) >= 7 && Number(reliability) >= 7 ? (
                          <AlertTriangle className="w-5 h-5 text-amber-500" />
                        ) : (
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        )}
                        <span className="font-semibold">Analysis</span>
                      </div>
                      <Badge
                        variant={
                          Number(severity) >= 7 && Number(reliability) >= 7
                            ? "destructive"
                            : "default"
                        }
                      >
                        {Number(severity) >= 7 && Number(reliability) >= 7
                          ? "Potential Crisis"
                          : "Low Risk"}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-lg border border-border p-3">
                        <p className="text-sm text-muted-foreground">
                          Severity
                        </p>
                        <p className="text-2xl font-bold">
                          {severity ?? "—"}/10
                        </p>
                      </div>
                      <div className="rounded-lg border border-border p-3">
                        <p className="text-sm text-muted-foreground">
                          Reliability
                        </p>
                        <p className="text-2xl font-bold">
                          {reliability ?? "—"}/10
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-sm text-muted-foreground">
                      {Number(severity) >= 7 && Number(reliability) >= 7
                        ? "⚠️ This may escalate into a crisis."
                        : "✅ This does not currently qualify as a crisis."}
                    </p>
                  </div>
                )}

                {/* Justification */}
                {justification && (
                  <div className="rounded-xl border border-border p-4 bg-background/60">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-5 h-5" />
                      <span className="font-semibold">Justification</span>
                    </div>
                    <ScrollArea className="max-h-48 pr-2">
                      <p className="text-sm leading-6 whitespace-pre-wrap">
                        {justification}
                      </p>
                    </ScrollArea>
                  </div>
                )}

                {/* Sources */}
                {sources && sources.length > 0 && (
                  <div className="rounded-xl border border-border p-4 bg-background/60">
                    <div className="flex items-center gap-2 mb-2">
                      <LinkIcon className="w-5 h-5" />
                      <span className="font-semibold">Sources</span>
                    </div>

                    <Separator className="my-3" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sources.map((s, i) => renderSourceCard(s, i))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export {
  ClaimsPage,
  ClaimsPageWithoutNav,
  CrisisPage,
  ClaimsByLocationPage,
  DashboardPage,
};
