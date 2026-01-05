export default function ConsentPendingPage() {
  return (
    <div className="min-h-[50vh]">
      <div className="max-w-md mx-auto mt-20 p-8 border rounded text-center">
        <h1 className="text-2xl font-bold mb-4">Parental Consent Required</h1>
        <p className="mb-4 text-gray-700">
          Thank you for signing up! Because you are under 18, a parent or guardian must provide consent before you can access all features.
        </p>
        <p className="mb-4 text-gray-700">
          We have sent a consent request to your parent or guardian. Please ask them to check their email (or SMS) and follow the instructions.
        </p>
        <p className="text-gray-500 text-sm">
          If you did not receive the email, please check your spam folder or contact support.
        </p>
      </div>
    </div>
  );
}
