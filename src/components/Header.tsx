import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Separator } from '@/components/ui/separator';

const linkBase = 'px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ease-in-out whitespace-nowrap';
const linkActive = 'bg-primary text-primary-foreground shadow-md scale-105';
const linkInactive = 'text-muted-foreground hover:text-foreground hover:bg-primary/10 hover:scale-105';

const Header: React.FC = () => {
  return (
    <header className="w-full sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 shadow-sm">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 h-16 grid grid-cols-12 items-center">
        <div className="col-span-3 flex items-center justify-start">
          <Link to="/products" className="inline-flex items-center rounded-xl bg-gradient-to-r from-primary to-primary/80 px-3 sm:px-4 py-2 text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-primary-foreground hover:shadow-lg hover:scale-105 transition-all duration-200" aria-label="Elchemy Home">
            Elchemy
          </Link>
        </div>
        <nav className="col-span-6 flex items-center justify-center gap-1">
            <NavLink
              to="/products"
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
            >
              Product
            </NavLink>
            <NavLink
              to="/suppliers"
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
            >
              Supplier
            </NavLink>
            <NavLink
              to="/upload"
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
            >
              Upload
            </NavLink>
            <NavLink
              to="/files"
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
            >
              Files
            </NavLink>
        </nav>
        <div className="col-span-3 flex items-center justify-end"></div>
      </div>
      <Separator />
    </header>
  );
};

export default Header;


