// app/checkout/cancel/page.tsx

export default function CancelPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold text-red-600 mb-4">Payment Cancelled ❌</h1>
      <p className="text-lg text-muted-foreground mb-6">
        Looks like you didn’t complete the payment.
      </p>
      <a href="/checkout" className="underline text-blue-500">
        Try Again
      </a>
    </div>
  )
}
