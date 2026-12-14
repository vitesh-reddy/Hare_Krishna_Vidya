import React from 'react'

const Loader = ({ size = 'page', label = 'Loading the admin console' }) => {
  if (size === 'inline') {
    return (
      <div role='status' className='flex w-full animate-appear items-center justify-center gap-[0.75rem] py-[1.5rem] font-inter text-[0.875rem] text-muted'>
        <span aria-hidden='true' className='relative flex h-[1.75rem] w-[1.75rem] items-center justify-center'>
          <span className='absolute inset-0 animate-[spin_1.4s_linear_infinite] rounded-full border-2 border-cream-dark border-t-accent motion-reduce:animate-none' />
          <span className='h-[0.5rem] w-[0.5rem] rounded-full bg-accent' />
        </span>
        <span>{label}</span>
      </div>
    )
  }

  return (
    <div role='status' className='flex min-h-screen w-full animate-appear flex-col items-center justify-center gap-[1.25rem] bg-neutral-background font-inter'>
      <span aria-hidden='true' className='relative flex h-[5rem] w-[5rem] items-center justify-center'>
        <span className='absolute inset-0 animate-[spin_1.6s_linear_infinite] rounded-full border-[3px] border-cream-dark border-t-accent motion-reduce:animate-none' />
        <span className='flex h-[3.75rem] w-[3.75rem] items-center justify-center rounded-full bg-accent text-[1.375rem] font-semibold text-primary-blue'>हरे</span>
      </span>
      <span aria-hidden='true' className='text-[1.125rem] font-bold'>
        <span className='text-primary-blue'>HARE KRISHNA</span>
        <span className='text-accent-yellow'> VIDYA</span>
      </span>
      <span className='text-[0.875rem] text-muted'>{label}</span>
    </div>
  )
}

export default Loader
