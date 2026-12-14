import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface QuantityStepperProps {
  id?: string;
  label: string;
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const QuantityStepper: React.FC<QuantityStepperProps> = ({ id, label, value, onDecrease, onIncrease, onChange }) => {
  return (
    <div className="inline-flex items-center rounded-full border border-[#cfcfcf] bg-white p-[0.25rem]">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onDecrease}
        aria-label={`Decrease ${label}`}
        className="h-[2.25rem] w-[2.25rem] text-[#0b3954] [&_svg]:size-[1rem]"
      >
        <Minus aria-hidden="true" />
      </Button>
      <Input
        id={id}
        type="number"
        min="1"
        value={value}
        onChange={onChange}
        aria-label={label}
        className="h-[2.25rem] w-[3.5rem] rounded-full border-0 px-0 text-center font-semibold hover:border-0 focus-visible:ring-[#0b3954] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onIncrease}
        aria-label={`Increase ${label}`}
        className="h-[2.25rem] w-[2.25rem] text-[#0b3954] [&_svg]:size-[1rem]"
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
};

export default QuantityStepper;
