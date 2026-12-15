import { redirect } from 'next/navigation';

/** This app is the company-website admin only: send visitors straight to the panel. */
export default function Home() { redirect('/admin'); }
