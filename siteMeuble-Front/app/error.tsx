"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useTranslation } from "@/hooks/useTranslation"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const { t } = useTranslation()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-[60vh] flex flex-col items-center justify-center px-4"
    >
      <h2 className="text-4xl font-bold text-gray-900 mb-4">{t("common.error") as string}</h2>
      <p className="text-xl text-gray-600 mb-8">{t("common.somethingWentWrong") as string}</p>
      <div className="flex gap-4">
        <Button onClick={() => reset()}>
          {t("common.tryAgain") as string}
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            {t("common.backToHome") as string}
          </Link>
        </Button>
      </div>
    </motion.div>
  )
}
