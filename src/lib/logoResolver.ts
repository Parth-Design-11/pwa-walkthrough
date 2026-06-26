// Maps DB logo_url paths to imported assets
import hdfcLogo from '@/assets/logos/hdfc.png';
import hdfcCreditCardLogo from '@/assets/logos/hdfc-credit-card.png';
import hdfcHomeLoanLogo from '@/assets/logos/hdfc-home-loan.jpg';
import apolloLogo from '@/assets/logos/apollo.png';
import amazonLogo from '@/assets/logos/amazon.jpeg';
import iciciLogo from '@/assets/logos/icici.jpeg';
import swiggyLogo from '@/assets/logos/swiggy.png';
import myntraLogo from '@/assets/logos/myntra.png';
import sbiLogo from '@/assets/logos/sbi.png';
import axisLogo from '@/assets/logos/axis.png';
import kotakLogo from '@/assets/logos/kotak.png';
import bajajFinservLogo from '@/assets/logos/bajaj-finserv.png';
import licLogo from '@/assets/logos/lic.png';
import maxHealthcareLogo from '@/assets/logos/max-healthcare.png';
import fortisLogo from '@/assets/logos/fortis.png';
import manipalLogo from '@/assets/logos/manipal.png';
import medantaLogo from '@/assets/logos/medanta.png';
import narayanaHealthLogo from '@/assets/logos/narayana-health.png';

const logoMap: Record<string, string> = {
  '/logos/hdfc.png': hdfcLogo,
  '/logos/hdfc-credit-card.png': hdfcCreditCardLogo,
  '/logos/hdfc-home-loan.jpg': hdfcHomeLoanLogo,
  '/logos/apollo.png': apolloLogo,
  '/logos/amazon.jpeg': amazonLogo,
  '/logos/icici.jpeg': iciciLogo,
  '/logos/swiggy.png': swiggyLogo,
  '/logos/myntra.png': myntraLogo,
  '/logos/sbi.png': sbiLogo,
  '/logos/axis.png': axisLogo,
  '/logos/kotak.png': kotakLogo,
  '/logos/bajaj-finserv.png': bajajFinservLogo,
  '/logos/lic.png': licLogo,
  '/logos/max-healthcare.png': maxHealthcareLogo,
  '/logos/fortis.png': fortisLogo,
  '/logos/manipal.png': manipalLogo,
  '/logos/medanta.png': medantaLogo,
  '/logos/narayana-health.png': narayanaHealthLogo,
};

export function resolveLogoUrl(dbPath: string | null): string {
  if (!dbPath) return '';
  return logoMap[dbPath] ?? dbPath;
}
