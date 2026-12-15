import { useNavigate, useLocation } from 'react-router-dom';

interface ManufacturingTabsProps {
  classPrefix: string;
}

const navItems = [
  { name: 'Forging &\nCold Heading', path: '/forging-cold-heading' },
  { name: 'Thread Rolling &\nMachining', path: '/thread-rolling-machining' },
  { name: 'Heat Treatment &\nFinishing', path: '/heat-treatment-plating' },
  { name: 'Testing &\nInspection', path: '/testing-inspection' },
  { name: 'Production\nCapacity', path: '/production-capacity' }
];

export default function ManufacturingTabs({ classPrefix }: ManufacturingTabsProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className={`${classPrefix}-tabs`}>
      {navItems.map((item, index) => (
        <div
          key={index}
          className={`${classPrefix}-tab ${isActive(item.path) ? `${classPrefix}-tab--active` : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span>{item.name}</span>
        </div>
      ))}
    </nav>
  );
}