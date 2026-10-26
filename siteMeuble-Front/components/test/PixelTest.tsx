"use client"

import React, { useState } from "react"
import { useDynamicPixels } from "@/hooks/useDynamicPixels"
import {
  trackPageView,
  trackViewContent,
  trackAddToCart,
  trackInitiateCheckout,
  trackPurchase,
  captureAdParameters,
  initFacebookPixel,
  initTikTokPixel,
} from "@/lib/pixel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

export default function PixelTest() {
  const { facebookPixelIds, tiktokPixelIds, adClicks, loading, error, refetch } = useDynamicPixels()

  const [inputFbId, setInputFbId] = useState("")
  const [inputTtId, setInputTtId] = useState("")
  const [adUrlQuery, setAdUrlQuery] = useState("?fb_pixel=998877665544&fbclid=fb_ad_click_example_123")

  const handleApplyAdPixel = () => {
    if (!inputFbId.trim() && !inputTtId.trim()) {
      toast.error("Veuillez saisir au moins un Pixel ID.")
      return
    }

    if (inputFbId.trim()) initFacebookPixel(inputFbId.trim())
    if (inputTtId.trim()) initTikTokPixel(inputTtId.trim())

    toast.success("Pixel d'annonce ajouté et activé !")
    refetch()
  }

  const handleSimulateAdTraffic = () => {
    if (!adUrlQuery.trim()) return
    captureAdParameters(adUrlQuery.trim())
    toast.success("Paramètres d'annonce simulés et capturés avec succès !")
    refetch()
  }

  return (
    <Card className="max-w-2xl mx-auto my-8 border-2 border-yellow-300 shadow-md">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center justify-between">
          <span>🎯 Universal Ad & Pixel Engine</span>
          {loading && <span className="text-sm font-normal text-yellow-600">Chargement...</span>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status */}
        <div className="bg-gray-50 p-4 rounded-lg space-y-3 text-sm">
          <div>
            <strong>Meta (Facebook) Pixels Actifs :</strong>{" "}
            {facebookPixelIds.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {facebookPixelIds.map((id) => (
                  <span
                    key={id}
                    className="font-mono text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded font-semibold"
                  >
                    {id}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-500 font-medium">Aucun (en attente d'une annonce ou config)</span>
            )}
          </div>

          <div>
            <strong>TikTok Pixels Actifs :</strong>{" "}
            {tiktokPixelIds.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {tiktokPixelIds.map((id) => (
                  <span
                    key={id}
                    className="font-mono text-xs px-2 py-1 bg-black text-white rounded font-semibold"
                  >
                    {id}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-500 font-medium">Aucun (en attente d'une annonce ou config)</span>
            )}
          </div>

          <div>
            <strong>Attribution des Clics d'Annonces :</strong>
            <div className="text-xs font-mono text-gray-700 bg-white p-2 rounded border mt-1 space-y-1">
              <div>fbclid: {adClicks.fbclid || <span className="text-gray-400">aucun</span>}</div>
              <div>ttclid: {adClicks.ttclid || <span className="text-gray-400">aucun</span>}</div>
              {adClicks.utmSource && <div>source: {adClicks.utmSource}</div>}
              {adClicks.utmCampaign && <div>campaign: {adClicks.utmCampaign}</div>}
            </div>
          </div>

          {error && <p className="text-red-500 text-xs">Erreur: {error}</p>}
          <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
            Recharger depuis l'API / Session
          </Button>
        </div>

        {/* Simulate incoming ad URL */}
        <div className="space-y-2 p-4 border border-blue-200 bg-blue-50/50 rounded-lg">
          <h4 className="font-semibold text-sm text-blue-900">
            Tester l'arrivée depuis N'IMPORTE QUELLE annonce (URL Query) :
          </h4>
          <p className="text-xs text-blue-700">
            N'importe quelle campagne Meta ou TikTok avec <code>?fb_pixel=...</code>, <code>?tt_pixel=...</code>,{" "}
            <code>?fbclid=...</code> ou <code>?ttclid=...</code> est automatiquement capturée et attribuée.
          </p>
          <div className="flex gap-2">
            <Input
              value={adUrlQuery}
              onChange={(e) => setAdUrlQuery(e.target.value)}
              placeholder="?fb_pixel=...&fbclid=..."
              className="bg-white text-xs font-mono"
            />
            <Button size="sm" onClick={handleSimulateAdTraffic}>
              Simuler
            </Button>
          </div>
        </div>

        {/* Add custom pixel dynamically */}
        <div className="space-y-3 p-4 border rounded-lg">
          <h4 className="font-semibold text-sm text-gray-800">
            Ajouter manuellement un pixel d'annonce :
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="Meta Pixel (ex: 1234567890123456)"
              value={inputFbId}
              onChange={(e) => setInputFbId(e.target.value)}
            />
            <Input
              placeholder="TikTok Pixel (ex: C1234567890ABCDEF123)"
              value={inputTtId}
              onChange={(e) => setInputTtId(e.target.value)}
            />
          </div>
          <Button onClick={handleApplyAdPixel} className="w-full btn-primary">
            Activer pour cette session
          </Button>
        </div>

        {/* Test events */}
        <div className="space-y-2">
          <h4 className="font-semibold text-sm text-gray-800">
            Déclencher des événements (envoyés à TOUS les pixels actifs de l'annonce) :
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                trackPageView()
                toast.info("PageView envoyé !")
              }}
            >
              PageView
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                trackViewContent({
                  id: "test-prod-1",
                  name: "Salon de luxe Test",
                  category: "Salon",
                  price: 45000,
                })
                toast.info("ViewContent envoyé !")
              }}
            >
              ViewContent
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                trackAddToCart({
                  id: "test-prod-1",
                  name: "Salon de luxe Test",
                  category: "Salon",
                  price: 45000,
                  quantity: 1,
                })
                toast.info("AddToCart envoyé !")
              }}
            >
              AddToCart
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                trackPurchase({
                  orderId: "TEST-CMD-999",
                  items: [{ id: "test-prod-1", name: "Salon de luxe Test", price: 45000, quantity: 1 }],
                  total: 45000,
                })
                toast.info("Purchase envoyé !")
              }}
            >
              Purchase
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
