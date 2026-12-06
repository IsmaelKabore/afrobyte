"use client";

import { useEffect, useState } from "react";
import { SiApple, SiGoogleplay } from "@icons-pack/react-simple-icons";
import { STORE_LINKS } from "@/lib/site";

const IOS = STORE_LINKS["delivery-ios"] as string;
const ANDROID = STORE_LINKS["delivery-android"] as string;

/** Boutons de l'app AfroBite Livreur ; sur téléphone, ouverture directe du store. */
export function DriverStoreButtons() {
  const [os, setOs] = useState<"ios" | "android" | "other">("other");

  useEffect(() => {
    const ua = navigator.userAgent;
    const detected = /iPhone|iPad|iPod/i.test(ua) ? "ios" : /Android/i.test(ua) ? "android" : "other";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- détection du système, côté client uniquement
    setOs(detected);
    // QR code scanné avec le téléphone : on ouvre directement le bon store.
    if (detected !== "other") {
      const t = setTimeout(() => window.location.assign(detected === "ios" ? IOS : ANDROID), 600);
      return () => clearTimeout(t);
    }
  }, []);

  const apple = (
    <a key="ios" className="store-badge dl-badge" href={IOS} rel="noopener noreferrer">
      <SiApple color="currentColor" aria-hidden />
      <span>
        <small>Télécharger sur</small>
        <strong>App Store</strong>
      </span>
    </a>
  );
  const play = (
    <a key="android" className="store-badge dl-badge" href={ANDROID} rel="noopener noreferrer">
      <SiGoogleplay color="currentColor" aria-hidden />
      <span>
        <small>Disponible sur</small>
        <strong>Google Play</strong>
      </span>
    </a>
  );
  return <div className="store-badges dl-badges">{os === "android" ? [play, apple] : [apple, play]}</div>;
}
