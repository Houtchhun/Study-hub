// components/SocialLoginButtons.tsx
export default function SocialLoginButtons() {
  const handleSocialLogin = (provider: 'github' | 'google') => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!baseUrl) {
      console.error('NEXT_PUBLIC_API_BASE_URL is not defined');
      return;
    }
    
    // Map simple names to actual backend names
    const backendNames = {
      github: 'github',
      google: 'google-oauth2'  // Map 'google' to 'google-oauth2'
    };
    
    window.location.href = `${baseUrl}/auth/login/${backendNames[provider]}/`;
  };

  return (
    <div className="space-y-3">
      <button
        onClick={() => handleSocialLogin('github')}
        className="w-full bg-gray-800 text-white py-2 px-4 rounded hover:bg-gray-700"
        type="button"
      >
        Continue with GitHub
      </button>
      <button
        onClick={() => handleSocialLogin('google')}
        className="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-500"
        type="button"
      >
        Continue with Google
      </button>
    </div>
  );
}