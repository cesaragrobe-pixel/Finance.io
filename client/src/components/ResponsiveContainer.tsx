import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  enableAnimation?: boolean;
}

export function ResponsiveContainer({
  children,
  className = '',
  maxWidth = 'full',
  padding = 'md',
  enableAnimation = false,
}: ResponsiveContainerProps) {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'w-full',
  };

  const paddingClasses = {
    sm: 'p-2 md:p-4',
    md: 'p-4 md:p-6',
    lg: 'p-6 md:p-8',
    xl: 'p-8 md:p-12',
  };

  const containerClass = cn(
    'mx-auto',
    maxWidthClasses[maxWidth],
    paddingClasses[padding],
    className
  );

  if (enableAnimation) {
    return (
      <motion.div
        className={containerClass}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={containerClass}>{children}</div>;
}

export function ResponsiveGrid({
  children,
  cols = 1,
  mdCols = 2,
  lgCols = 3,
  xlCols = 4,
  gap = 'md',
  className = '',
}: {
  children: React.ReactNode;
  cols?: number;
  mdCols?: number;
  lgCols?: number;
  xlCols?: number;
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const gapClasses = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
  };

  const gridClass = cn(
    'grid',
    `grid-cols-${cols}`,
    `md:grid-cols-${mdCols}`,
    `lg:grid-cols-${lgCols}`,
    `xl:grid-cols-${xlCols}`,
    gapClasses[gap],
    className
  );

  return <div className={gridClass}>{children}</div>;
}

export function MobileFirst({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(
      // Mobile first approach
      'flex flex-col space-y-4',
      // Tablet and up
      'md:space-y-0 md:space-x-4 md:flex-row',
      // Desktop adjustments
      'lg:space-x-6',
      className
    )}>
      {children}
    </div>
  );
}

export function ResponsiveText({
  children,
  size = 'base',
  weight = 'normal',
  className = '',
}: {
  children: React.ReactNode;
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl';
  weight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold';
  className?: string;
}) {
  const sizeClasses = {
    xs: 'text-xs md:text-sm',
    sm: 'text-sm md:text-base',
    base: 'text-base md:text-lg',
    lg: 'text-lg md:text-xl',
    xl: 'text-xl md:text-2xl',
    '2xl': 'text-2xl md:text-3xl',
    '3xl': 'text-3xl md:text-4xl lg:text-5xl',
  };

  const weightClasses = {
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  };

  return (
    <span className={cn(
      sizeClasses[size],
      weightClasses[weight],
      className
    )}>
      {children}
    </span>
  );
}