import { motion } from 'framer-motion';
import { Card, CardProps } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AnimatedCardProps extends CardProps {
  children: React.ReactNode;
  hoverScale?: number;
  delay?: number;
  className?: string;
  enableHover?: boolean;
  enableTap?: boolean;
}

export function AnimatedCard({
  children,
  hoverScale = 1.02,
  delay = 0,
  className = '',
  enableHover = true,
  enableTap = true,
  ...props
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.3, 
        delay,
        ease: 'easeOut'
      }}
      whileHover={enableHover ? { scale: hoverScale, y: -2 } : undefined}
      whileTap={enableTap ? { scale: 0.98 } : undefined}
      className={cn('transition-shadow duration-200', className)}
      style={{ transformOrigin: 'center center' }}
    >
      <Card
        className={cn(
          'hover:shadow-lg border transition-colors duration-200',
          'hover:border-primary/20 hover:bg-card/50',
          className
        )}
        {...props}
      >
        {children}
      </Card>
    </motion.div>
  );
}

export function PulseCard({
  children,
  className = '',
  ...props
}: {
  children: React.ReactNode;
  className?: string;
} & CardProps) {
  return (
    <motion.div
      animate={{
        boxShadow: [
          "0 0 0 0 hsl(var(--primary) / 0.7)",
          "0 0 0 10px hsl(var(--primary) / 0)",
          "0 0 0 0 hsl(var(--primary) / 0)"
        ]
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeOut"
      }}
    >
      <Card className={cn('relative', className)} {...props}>
        {children}
      </Card>
    </motion.div>
  );
}

export function GlowCard({
  children,
  className = '',
  glowColor = 'primary',
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: 'primary' | 'success' | 'warning' | 'destructive';
} & CardProps) {
  const glowColors = {
    primary: 'hsl(var(--primary) / 0.3)',
    success: 'hsl(142 76% 36% / 0.3)',
    warning: 'hsl(38 92% 50% / 0.3)',
    destructive: 'hsl(var(--destructive) / 0.3)',
  };

  return (
    <motion.div
      whileHover={{
        boxShadow: `0 0 20px ${glowColors[glowColor]}`,
      }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        className={cn(
          'transition-all duration-300 border-2',
          'hover:border-opacity-50',
          glowColor === 'primary' && 'hover:border-primary/50',
          glowColor === 'success' && 'hover:border-green-500/50',
          glowColor === 'warning' && 'hover:border-yellow-500/50',
          glowColor === 'destructive' && 'hover:border-red-500/50',
          className
        )} 
        {...props}
      >
        {children}
      </Card>
    </motion.div>
  );
}

export function InteractiveCard({
  children,
  onClick,
  className = '',
  disabled = false,
  ...props
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
} & CardProps) {
  return (
    <motion.div
      whileHover={!disabled ? { 
        scale: 1.02, 
        y: -4,
        boxShadow: "0 8px 25px rgba(0,0,0,0.1)"
      } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 25 
      }}
      className={cn(
        disabled && 'opacity-50 cursor-not-allowed',
        !disabled && onClick && 'cursor-pointer'
      )}
      onClick={!disabled ? onClick : undefined}
    >
      <Card 
        className={cn(
          'transition-all duration-200',
          !disabled && onClick && 'hover:border-primary/30 hover:shadow-md',
          className
        )} 
        {...props}
      >
        {children}
      </Card>
    </motion.div>
  );
}