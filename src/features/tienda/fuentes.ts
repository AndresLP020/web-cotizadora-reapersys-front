import { Instrument_Serif, Inter } from 'next/font/google';

const serif = Instrument_Serif({ variable: '--t-serif', subsets: ['latin'], weight: '400' });
const inter = Inter({ variable: '--t-sans', subsets: ['latin'] });

export const clasesFuentes = `${serif.variable} ${inter.variable}`;
