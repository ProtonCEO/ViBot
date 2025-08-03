// app/checkout/success/page.tsx

export default function SuccessPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold text-green-600 mb-4">Payment Successful 🎉</h1>
      <p className="text-lg text-muted-foreground mb-6">
        You now have full access. Enjoy using your AI bot!
      </p>
      <a href="/explore" className="underline text-blue-500">
        Go back to Explore
      </a>
    </div>
  )
}
