"use client";

import { useState } from "react";

// Logo paths from Simple Icons (CC0). Brand marks are used only to label real
// share / open-in links — Bridge Buddies has no partnership with these apps.
const SITE = "https://bridge-buddies-web.vercel.app";
const PROMPT =
  "I just matched with a new campus buddy on Bridge Buddies. Help me write a short, friendly, low-pressure first message suggesting we grab coffee this week.";
const enc = encodeURIComponent;

const links = {
  claude: `https://claude.ai/new?q=${enc(PROMPT)}`,
  chatgpt: `https://chatgpt.com/?q=${enc(PROMPT)}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(SITE)}`,
  snapchat: `https://www.snapchat.com/scan?attachmentUrl=${enc(SITE)}`,
};

function Logo({ path, className, label }: { path: string; className: string; label: string }) {
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={label} className={className} fill="currentColor">
      <path d={path} />
    </svg>
  );
}

const CLAUDE = "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z";
const OPENAI = "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z";
const SNAP = "M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z";
const INSTA = "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077";

const linkCls =
  "group inline-flex items-center gap-1 border-b-2 border-current/30 pb-0.5 font-medium transition hover:border-current focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink";
const Arrow = () => <span aria-hidden="true" className="transition group-hover:translate-x-1 motion-reduce:transition-none">→</span>;
const label = "text-xs font-semibold uppercase tracking-[0.2em]";

export default function ConnectBento() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link:", SITE);
    }
  };

  return (
    <section aria-labelledby="connect-title" className="mx-auto w-full max-w-6xl px-4 py-20 md:px-6">
      <h2 id="connect-title" className="display text-center text-5xl md:text-7xl">Bring the apps you already talk on</h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-muted">
        Get a hand with the first message, then bring your friends along.
      </p>

      <div className="mt-12 grid gap-4 md:grid-cols-6 md:grid-rows-[auto_auto]">
        {/* Icebreaker help: tall card */}
        <article className="flex flex-col overflow-hidden rounded-[2rem] bg-paper md:col-span-2 md:row-span-2">
          <div className="flex aspect-[4/3] items-center justify-center gap-6 bg-peach/25 md:aspect-auto md:flex-1">
            <Logo path={CLAUDE} label="Claude" className="h-14 w-14 text-[#D97757]" />
            <span aria-hidden="true" className="text-3xl text-muted">·</span>
            <Logo path={OPENAI} label="ChatGPT" className="h-14 w-14 text-ink" />
          </div>
          <div className="p-8">
            <p className={label}>Icebreakers</p>
            <h3 className="display mt-4 text-3xl">Stuck on what to say? Ask Claude or ChatGPT.</h3>
            <div className="mt-6 flex flex-wrap gap-6">
              <a href={links.claude} target="_blank" rel="noopener noreferrer" className={linkCls}>Ask Claude <Arrow /></a>
              <a href={links.chatgpt} target="_blank" rel="noopener noreferrer" className={linkCls}>Ask ChatGPT <Arrow /></a>
            </div>
          </div>
        </article>

        {/* Get started: wide card */}
        <article className="grain flex flex-col justify-between gap-8 overflow-hidden rounded-[2rem] bg-forest p-8 text-white md:col-span-4 md:flex-row md:items-center">
          <div>
            <h3 className="display text-4xl">Get started with Bridge Buddies</h3>
            <p className="mt-4 max-w-md text-white/80">Pick your comfort bubbles, see why you match, and say hi — it takes about a minute.</p>
            <a href="/login" className={`${linkCls} mt-6`}>Find my buddy <Arrow /></a>
          </div>
          <div aria-hidden="true" className="flex shrink-0 items-center gap-3">
            <span className="anim-bob flex h-16 w-16 items-center justify-center rounded-2xl bg-sky text-3xl">👋</span>
            <span className="anim-bob-alt flex h-16 w-16 items-center justify-center rounded-2xl bg-peach text-3xl">☕</span>
            <span className="anim-bob flex h-16 w-16 items-center justify-center rounded-2xl bg-lime text-3xl">📚</span>
          </div>
        </article>

        {/* LinkedIn */}
        <article className="flex flex-col justify-between rounded-[2rem] bg-paper p-8 md:col-span-2">
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A66C2] text-xl font-bold text-white">in</span>
          <div className="mt-8">
            <p className={label}>LinkedIn</p>
            <h3 className="display mt-3 text-2xl">Tell your classmates you&apos;re open to meeting people.</h3>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={`${linkCls} mt-5`}>Share on LinkedIn <Arrow /></a>
          </div>
        </article>

        {/* Snapchat + Instagram */}
        <article className="flex flex-col justify-between rounded-[2rem] bg-lime/40 p-8 md:col-span-1">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFC00]">
            <Logo path={SNAP} label="Snapchat" className="h-7 w-7 text-ink" />
          </span>
          <div className="mt-8">
            <p className={label}>Snapchat</p>
            <a href={links.snapchat} target="_blank" rel="noopener noreferrer" className={`${linkCls} mt-3`}>Send a Snap <Arrow /></a>
          </div>
        </article>
        <article className="flex flex-col justify-between rounded-[2rem] bg-sky/30 p-8 md:col-span-1">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5]">
            <Logo path={INSTA} label="Instagram" className="h-7 w-7 text-white" />
          </span>
          <div className="mt-8">
            <p className={label}>Instagram</p>
            <button type="button" onClick={copy} className={`${linkCls} mt-3`} aria-live="polite">
              {copied ? "Link copied ✓" : "Copy for your story"} {!copied && <Arrow />}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
