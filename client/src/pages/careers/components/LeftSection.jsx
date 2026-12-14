import React from 'react'
import BlurImage from '@/components/common/BlurImage';

const LeftSection = () => {
  return (
    <section className='hidden md:block h-[90vh] w-[50vw] overflow-hidden'>
      <BlurImage
        priority
        src="assets/careers 1.png"
        alt="Smiling professionals collaborating in a bright modern office with the word Careers displayed prominently, conveying a welcoming and optimistic atmosphere"
        className='w-full h-[90vh]'
        draggable={false}
      />
    </section>
  )
}

export default LeftSection