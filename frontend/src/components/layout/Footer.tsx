import Link from 'next/link';
import { HiHome } from 'react-icons/hi';

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <HiHome className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold text-foreground">Student Boarding Hub</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Find your perfect student accommodation. Browse verified boarding houses near your campus.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/listings" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Browse Listings</Link></li>
              <li><Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing Plans</Link></li>
              <li><Link href="/register" className="text-sm text-muted-foreground hover:text-foreground transition-colors">List Your Property</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">For Students</h3>
            <ul className="space-y-2">
              <li><Link href="/register" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Create Account</Link></li>
              <li><Link href="/listings" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Search Rooms</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Contact</h3>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground">support@studentboardinghub.com</li>
              <li className="text-sm text-muted-foreground">+27 12 345 6789</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Student Boarding Hub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
