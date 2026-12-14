import React from 'react';
import toast from 'react-hot-toast';
import { Navigate } from 'react-router-dom';
import BlurImage from '../../../components/common/BlurImage';
import { Skeleton } from '../../../TSX-src/components/ui/skeleton';

const tagColors = [
  'bg-[#F0F9FF] text-[#026AA2]',
  'bg-[#FDF2FA] text-[#C11574]',
  'bg-[#ECFDF3] text-[#027A48]',
  'bg-[#F9F5FF] text-[#6941C6]',
  'bg-[#FFFAF5] text-[#C4320A]',
  'bg-[#EEF4FF] text-[#175CD3]',
  'bg-[#FEF2F2] text-[#DC2626]',
  'bg-[#FFFBEB] text-[#F59E0B]',
  'bg-[#FFF7FB] text-[#DB2777]',
];


let lastColorIndex = -1;
const getRandomColor = () => {
  let index;
  do {
    index = Math.floor(Math.random() * tagColors.length);
  } while (index === lastColorIndex && tagColors.length > 1);

  lastColorIndex = index;
  return tagColors[index];
};

export const BlogCardSkeleton = () => (
  <div className="flex flex-col mb-[1rem]">
    <Skeleton className="w-full h-[13rem] mb-[0.75rem] rounded-none" />
    <div className="flex h-[1.3125rem] items-center mb-[0.35rem]">
      <Skeleton className="h-[0.75rem] w-[45%]" />
    </div>
    <div className="flex justify-between items-start mb-[0.75rem]">
      <div className="flex w-[80%] flex-col">
        <div className="flex h-[1.875rem] items-center">
          <Skeleton className="h-[1.125rem] w-full" />
        </div>
        <div className="flex h-[1.875rem] items-center">
          <Skeleton className="h-[1.125rem] w-[60%]" />
        </div>
      </div>
      <Skeleton className="mt-[0.25rem] h-[1.875rem] w-[1.875rem]" />
    </div>
    <div className="flex h-[1.3125rem] items-center">
      <Skeleton className="h-[0.75rem] w-full" />
    </div>
    <div className="flex h-[1.3125rem] items-center mb-[0.75rem]">
      <Skeleton className="h-[0.75rem] w-[70%]" />
    </div>
    <Skeleton className="h-[1.625rem] w-[5rem] rounded-[1rem]" />
  </div>
);

export const BlogCard = React.memo(({ blog }) => {
  return (
  <div className="flex flex-col mb-[1rem]">
    <BlurImage
      src={blog.image}
      alt=""
      sizes="(min-width: 768px) 30vw, 85vw"
      className="w-full h-[13rem] mb-[0.75rem]"
      imgClassName="object-cover"
    />
    <p className="text-[0.875rem] self-start text-[#6941C6] font-medium mb-[0.35rem]">
      {blog.author} • {new Date(blog.date).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })}
    </p>
    <div className='flex justify-between items-start mb-[0.75rem]'>
      <p className="text-[1.25rem] text-start font-semibold text-[#101828] line-clamp-2">
        {blog.title}
      </p>
      <svg className='mt-[0.25rem]' width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 17L17 7M17 7H7M17 7V17" stroke="#101828" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
    <p className="text-[0.875rem] text-start text-[#667085] mb-[0.75rem] line-clamp-2">{blog.excerpt}</p>
    <div className="flex items-start flex-wrap gap-[0.5rem]">
      {blog?.tags?.map((tag, index) => (
        <span
          key={index}
          className={`px-[0.5rem] py-[0.25rem] text-[0.75rem] rounded-[1rem] font-medium ${getRandomColor()}`}
        >
          {tag}
        </span>
      ))}
    </div>
  </div>
)});
