"use client"

import Link from "next/link"
import { useTranslation } from "@/hooks/useTranslation"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-[60vh] flex flex-col items-center justify-center px-4"
    >
      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
      <p className="text-xl text-gray-600 mb-8">{t("common.pageNotFound") as string}</p>
      <div className="flex gap-4">
        <Button asChild>
          <Link href="/">
            {t("common.backToHome") as string}
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/produits">
            {t("common.viewProducts") as string}
          </Link>
        </Button>
      </div>
    </motion.div>
  )
}
