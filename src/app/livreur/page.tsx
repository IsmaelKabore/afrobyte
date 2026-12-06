import type { Metadata } from "next";
import Image from "next/image";
import { DriverStoreButtons } from "./store-buttons";
import "../telecharger/telecharger.css";
import "./livreur.css";

/**
 * Lien du QR code « Deviens livreur » (séminaires, affiches) :
 * afrobite.app/livreur. Sur un téléphone, on ouvre directement l'app
 * AfroBite Livreur dans le bon store ; l'inscription se fait ensuite en
 * 5 étapes dans l'app (compte, photo, CNIB, vidéo, 2 situations).
 */
export const metadata: Metadata = {
  title: "Deviens livreur AfroBite",
  description:
    "Inscris-toi comme livreur AfroBite depuis ton téléphone : 5 étapes, une vidéo de 5 minutes, et ton compte est activé sous 24 h.",
  alternates: { canonical: "/livreur" },
  openGraph: {
    title: "Deviens livreur AfroBite à Ouaga",
    description: "Inscription en 5 étapes dans l'app. Compte activé sous 24 h. Plus besoin de passer au bureau.",
    url: "https://afrobite.app/livreur",
  },
};

const STEPS = [
  "Crée ton compte",
  "Prends ta photo",
  "Photographie ta CNIB",
  "Regarde la vidéo (5 min)",
  "Réponds à 2 situations",
];

export default function LivreurPage() {
  return (
    <main className="dl lv">
      <div className="dl-glow" aria-hidden />
      <section className="dl-copy">
        <Image src="/assets/logo-afrobite.png" alt="AfroBite" width={64} height={64} className="dl-logo" priority />
        <h1 className="dl-title">
          Deviens livreur <em>AfroBite.</em>
        </h1>
        <p className="dl-sub">
          Inscris-toi depuis ton téléphone, sans passer au bureau. Ton compte est activé sous 24 h.
        </p>
        <DriverStoreButtons />
        <p className="dl-note">Gratuit · Ouagadougou · frais de livraison payés en espèces</p>
      </section>
      <section className="lv-steps" aria-label="Les 5 étapes">
        <ol>
          {STEPS.map((s, i) => (
            <li key={s}>
              <span className="lv-num">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        <p className="lv-after">Ensuite, l&apos;équipe vérifie ton dossier et active ton compte sous 24 h.</p>
      </section>
    </main>
  );
}
