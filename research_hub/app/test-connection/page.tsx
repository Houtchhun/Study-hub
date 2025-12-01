'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function TestConnectionPage() {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [apiTests, setApiTests] = useState<any>({});
  const [testResults, setTestResults] = useState<any[]>([]);

  useEffect(() => {
    testBackendConnection();
  }, []);

  const testBackendConnection = async () => {
    setBackendStatus('checking');
    setTestResults([]);
    
    try {
      // Test 1: Backend availability
      const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
      addTestResult('Backend URL', baseUrl, 'info');
      
      // Test 2: API root endpoint
      try {
        const response = await fetch(`${baseUrl}/api/publications/`);
        if (response.ok) {
          const data = await response.json();
          addTestResult('GET /api/publications/', 'Success', 'success');
          addTestResult('Publications count', data.results?.length || data.length || 0, 'info');
          setBackendStatus('connected');
        } else {
          addTestResult('GET /api/publications/', `Failed: ${response.status}`, 'error');
          setBackendStatus('error');
        }
      } catch (error: any) {
        addTestResult('GET /api/publications/', `Error: ${error.message}`, 'error');
        setBackendStatus('error');
      }

      // Test 3: Groups endpoint
      try {
        const response = await fetch(`${baseUrl}/api/groups/`);
        if (response.ok) {
          const data = await response.json();
          addTestResult('GET /api/groups/', 'Success', 'success');
          addTestResult('Groups count', data.results?.length || data.length || 0, 'info');
        } else {
          addTestResult('GET /api/groups/', `Failed: ${response.status}`, 'error');
        }
      } catch (error: any) {
        addTestResult('GET /api/groups/', `Error: ${error.message}`, 'error');
      }

      // Test 4: Users endpoint
      try {
        const response = await fetch(`${baseUrl}/api/users/`);
        if (response.ok) {
          const data = await response.json();
          addTestResult('GET /api/users/', 'Success (requires auth)', 'success');
        } else if (response.status === 401 || response.status === 403) {
          addTestResult('GET /api/users/', 'Protected (as expected)', 'success');
        } else {
          addTestResult('GET /api/users/', `Failed: ${response.status}`, 'error');
        }
      } catch (error: any) {
        addTestResult('GET /api/users/', `Error: ${error.message}`, 'error');
      }

    } catch (error: any) {
      addTestResult('Connection test', `Failed: ${error.message}`, 'error');
      setBackendStatus('error');
    }
  };

  const addTestResult = (test: string, result: any, type: 'success' | 'error' | 'info') => {
    setTestResults(prev => [...prev, { test, result, type, timestamp: new Date().toISOString() }]);
  };

  const testRegistration = async () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
    const testEmail = `test${Date.now()}@example.com`;
    
    try {
      const response = await fetch(`${baseUrl}/api/auth/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          username: `testuser${Date.now()}`,
          password: 'testpass123',
          first_name: 'Test',
          last_name: 'User'
        })
      });

      if (response.ok) {
        const data = await response.json();
        addTestResult('POST /api/auth/register/', 'Success ✓', 'success');
        addTestResult('New user created', data.user?.email || testEmail, 'success');
        addTestResult('Access token received', data.access ? 'Yes ✓' : 'No', data.access ? 'success' : 'error');
      } else {
        const error = await response.json();
        addTestResult('POST /api/auth/register/', `Failed: ${JSON.stringify(error)}`, 'error');
      }
    } catch (error: any) {
      addTestResult('POST /api/auth/register/', `Error: ${error.message}`, 'error');
    }
  };

  const testLogin = async () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
    
    try {
      const response = await fetch(`${baseUrl}/api/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@example.com',
          password: 'admin123'
        })
      });

      if (response.ok) {
        const data = await response.json();
        addTestResult('POST /api/auth/login/', 'Success ✓', 'success');
        addTestResult('User logged in', data.user?.email || 'Unknown', 'success');
        addTestResult('Tokens received', data.access && data.refresh ? 'Yes ✓' : 'No', data.access ? 'success' : 'error');
      } else {
        const error = await response.json();
        addTestResult('POST /api/auth/login/', `Failed: ${JSON.stringify(error)}`, 'error');
      }
    } catch (error: any) {
      addTestResult('POST /api/auth/login/', `Error: ${error.message}`, 'error');
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Backend Connection Test
            {backendStatus === 'checking' && <Loader2 className="h-5 w-5 animate-spin" />}
            {backendStatus === 'connected' && <CheckCircle className="h-5 w-5 text-green-500" />}
            {backendStatus === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
          </CardTitle>
          <CardDescription>
            Testing connection between Next.js frontend and Django backend
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Button onClick={testBackendConnection} variant="outline">
              Retest Connection
            </Button>
            <Button onClick={testRegistration} variant="outline">
              Test Registration
            </Button>
            <Button onClick={testLogin} variant="outline">
              Test Login
            </Button>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold mb-2">Test Results:</h3>
            {testResults.map((result, index) => (
              <div key={index} className="flex items-start gap-2 p-2 border rounded">
                {result.type === 'success' && <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />}
                {result.type === 'error' && <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />}
                {result.type === 'info' && <div className="h-5 w-5 flex-shrink-0" />}
                <div className="flex-1">
                  <div className="font-medium">{result.test}</div>
                  <div className={`text-sm ${
                    result.type === 'success' ? 'text-green-600' : 
                    result.type === 'error' ? 'text-red-600' : 
                    'text-gray-600'
                  }`}>
                    {typeof result.result === 'object' 
                      ? JSON.stringify(result.result, null, 2) 
                      : result.result}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Available Endpoints</CardTitle>
          <CardDescription>Django REST API endpoints</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 text-sm">
            <div><Badge variant="outline">POST</Badge> /api/auth/register/ - Register new user</div>
            <div><Badge variant="outline">POST</Badge> /api/auth/login/ - Login user</div>
            <div><Badge variant="outline">POST</Badge> /api/auth/token/refresh/ - Refresh token</div>
            <div><Badge variant="outline">GET</Badge> /api/profile/ - Get user profile (auth required)</div>
            <div><Badge variant="outline">GET</Badge> /api/users/ - List users (auth required)</div>
            <div><Badge variant="outline">GET</Badge> /api/publications/ - List publications</div>
            <div><Badge variant="outline">GET</Badge> /api/groups/ - List groups</div>
            <div><Badge variant="outline">GET</Badge> /api/comments/ - List comments (auth required)</div>
            <div><Badge variant="outline">GET</Badge> /api/reviews/ - List reviews (auth required)</div>
            <div><Badge variant="outline">GET</Badge> /api/notifications/ - List notifications (auth required)</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
