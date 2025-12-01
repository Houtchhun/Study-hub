import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, username, password, first_name, last_name } = await req.json();

    // Django backend registration endpoint
    const backendUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/register/`;

    const response = await fetch(backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        email, 
        username: username || email.split('@')[0], // Use email prefix if no username
        password,
        first_name: first_name || '',
        last_name: last_name || ''
      }),
    });

    if (!response.ok) {
      // If the backend response is not successful, forward the error
      const errorData = await response.json();
      console.error("Backend registration failed:", errorData);
      return new NextResponse(JSON.stringify(errorData), { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });

  } catch (error) {
    console.error("Registration API route failed:", error);
    // Check if the error is network-related (e.g., backend is down)
    if (error instanceof TypeError) {
        return new NextResponse(
            JSON.stringify({ message: "Could not connect to the backend service." }), 
            { status: 503 } // Service Unavailable
        );
    }
    return new NextResponse(
        JSON.stringify({ message: "An unexpected error occurred." }),
        { status: 500 }
    );
  }
}
