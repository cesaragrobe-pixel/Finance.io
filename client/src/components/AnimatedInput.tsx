import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface AnimatedInputProps {
  id: string;
  name: string;
  type?: string;
  placeholder: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  'data-testid'?: string;
  className?: string;
  error?: string;
}

export function AnimatedInput({
  id,
  name,
  type = 'text',
  placeholder,
  label,
  value,
  onChange,
  required = false,
  'data-testid': testId,
  className = '',
  error,
}: AnimatedInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value.length > 0;
  const shouldFloat = isFocused || hasValue;

  return (
    <motion.div 
      className={cn('relative', className)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={type}
          placeholder=""
          value={value}
          onChange={onChange}
          required={required}
          data-testid={testId}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={cn(
            'peer pt-6 pb-2',
            error && 'border-destructive focus:border-destructive',
          )}
        />
        <motion.label
          htmlFor={id}
          className={cn(
            'absolute left-3 text-muted-foreground pointer-events-none transition-all duration-200',
            shouldFloat
              ? 'top-2 text-xs font-medium'
              : 'top-1/2 -translate-y-1/2 text-sm'
          )}
          animate={{
            fontSize: shouldFloat ? '0.75rem' : '0.875rem',
            y: shouldFloat ? 0 : '-50%',
            top: shouldFloat ? '0.5rem' : '50%',
          }}
          transition={{ duration: 0.2 }}
        >
          {label}
        </motion.label>
      </div>
      
      {error && (
        <motion.p
          className="text-destructive text-xs mt-1 ml-1"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </motion.div>
  );
}

export function AnimatedButton({
  children,
  isLoading = false,
  className = '',
  ...props
}: {
  children: React.ReactNode;
  isLoading?: boolean;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <motion.button
      className={cn(
        'w-full bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium',
        'hover:bg-primary/90 transition-colors duration-200',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'flex items-center justify-center gap-2',
        className
      )}
      whileHover={{ scale: isLoading ? 1 : 1.02 }}
      whileTap={{ scale: isLoading ? 1 : 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      disabled={isLoading}
      {...props}
    >
      {isLoading && (
        <motion.div
          className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      )}
      {children}
    </motion.button>
  );
}