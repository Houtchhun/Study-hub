import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth");
  }

  let userData = null;
  let error = null;

  try {
    // Use the CORRECT endpoint that exists
    const res = await fetch(`http://localhost:8000/api/auth/user-search/?email=${encodeURIComponent(session.user?.email || '')}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (res.ok) {
      userData = await res.json();
    } else {
      error = `Backend returned error: ${res.status} ${res.statusText}`;
    }
  } catch (err) {
    console.error("API error:", err);
    error = "Cannot connect to backend server. Make sure Django is running on port 8000.";
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-6">Dashboard</h1>

      {/* Show basic user info from NextAuth session */}
      <div className="mb-6 p-4 border rounded bg-gray-50">
        <h2 className="text-xl font-semibold mb-2">NextAuth Session</h2>
        <p><strong>Email:</strong> {session.user?.email}</p>
        <p><strong>Name:</strong> {session.user?.name}</p>
        <p><strong>Access Token:</strong> {session.accessToken ? "✅ Present" : "❌ Missing"}</p>
      </div>

      {/* Show backend user data */}
      <div className="p-4 border rounded bg-gray-100">
        <h2 className="text-xl font-semibold mb-2">Django Backend Data</h2>
        {error ? (
          <div className="text-red-600">
            <p><strong>Error:</strong> {error}</p>
            <p className="text-sm mt-2">
              Make sure:
              <br />• Django is running: <code>python manage.py runserver</code>
              <br />• Backend URL: <code>http://localhost:8000/api/auth/user-search/</code>
            </p>
          </div>
        ) : userData ? (
          <div className="space-y-2">
            <p><strong>User ID:</strong> {userData.id}</p>
            <p><strong>Email:</strong> {userData.email}</p>
            <p><strong>Username:</strong> {userData.username}</p>
            <p><strong>Phone:</strong> {userData.phone_number || 'Not set'}</p>
          </div>
        ) : (
          <p>Loading data from backend...</p>
        )}
      </div>
    </div>
  );
}