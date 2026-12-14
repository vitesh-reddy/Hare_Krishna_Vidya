import React, { useEffect, useState } from 'react';
import { useBlogs } from '../../../contexts/BlogContext';
import { Link } from 'react-router-dom';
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

const RecentBlogsSkeleton = () => (
  <div role="status" className="flex flex-col md:flex-row gap-[2rem] w-full animate-appear">
    <span className="sr-only">Loading recent posts</span>
    <div className="w-full md:w-[50%]">
      <div className="flex flex-col gap-[0.75rem]">
        <Skeleton className="w-full h-[13rem] rounded-none" />
        <div className="flex h-[1.3125rem] items-center">
          <Skeleton className="h-[0.75rem] w-[35%]" />
        </div>
        <div className="flex h-[1.875rem] items-center pr-[1rem]">
          <Skeleton className="h-[1.125rem] w-[70%]" />
        </div>
        <div className="flex flex-col">
          <div className="flex h-[1.35rem] items-center">
            <Skeleton className="h-[0.75rem] w-full" />
          </div>
          <div className="flex h-[1.35rem] items-center">
            <Skeleton className="h-[0.75rem] w-[60%]" />
          </div>
        </div>
        <Skeleton className="h-[1.375rem] w-[5rem] rounded-[1rem]" />
      </div>
    </div>

    <div className="w-full md:w-[50%] flex flex-col gap-[1.5rem]">
      {[0, 1].map((i) => (
        <div key={i} className="flex flex-col md:flex-row gap-[1rem] md:h-[11rem] md:pr-[2rem]">
          <Skeleton className="w-full md:w-[52.5%] h-[13rem] md:h-full shrink-0 rounded-none" />
          <div className="flex flex-1 flex-col justify-start pt-1 gap-[0.5rem]">
            <div className="flex h-[1.125rem] items-center">
              <Skeleton className="h-[0.625rem] w-[55%]" />
            </div>
            <div className="flex flex-col pr-[1rem]">
              <div className="flex h-[1.875rem] md:h-[1.25rem] items-center">
                <Skeleton className="h-[1rem] md:h-[0.875rem] w-full" />
              </div>
              <div className="flex h-[1.875rem] md:h-[1.25rem] items-center">
                <Skeleton className="h-[1rem] md:h-[0.875rem] w-[55%]" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex h-[1.3125rem] items-center">
                <Skeleton className="h-[0.75rem] w-full" />
              </div>
              <div className="flex h-[1.3125rem] items-center">
                <Skeleton className="h-[0.75rem] w-[65%]" />
              </div>
            </div>
            <Skeleton className="h-[1.3125rem] w-[4.5rem] rounded-[1rem]" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const RecentBlogs = React.memo(() => {
  const { recentBlogs, loadingRecent, fetchRecentBlogs } = useBlogs();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    fetchRecentBlogs();
    setMounted(true);
  }, []);

  // Before the first fetch starts there is one render with no posts yet; treat it as loading so the empty message never flashes.
  if (loadingRecent || (!mounted && !recentBlogs.length)) {
    return (
      <section className="w-[85vw] max-w-[100rem] py-[1.5rem] mt-[1rem]">
        <h2 className="text-[1.4rem] font-semibold mb-[1.35rem] text-[#101828]">Recent blog posts</h2>
        <RecentBlogsSkeleton />
      </section>
    );
  }
  if (!recentBlogs.length) return <div className="text-center">No recent blogs available</div>;

  return (
    <section className="w-[85vw] max-w-[100rem] py-[1.5rem] mt-[1rem]">
      <h2 className="text-[1.4rem] font-semibold mb-[1.35rem] text-[#101828]">Recent blog posts</h2>

      <div className="flex flex-col md:flex-row gap-[2rem] w-full">
        <Link to={`/blogs/${recentBlogs[0]._id}`} className="w-full md:w-[50%] cursor-pointer">
          <div className="flex flex-col gap-[0.75rem]">
            <BlurImage
              src={recentBlogs[0].image}
              alt=""
              sizes="(min-width: 768px) 42vw, 85vw"
              className="w-full h-[13rem]"
              imgClassName="object-cover"
            />
            <p className="text-[0.875rem] text-[#6941C6] font-medium">
              {recentBlogs[0].author} • {new Date(recentBlogs[0].date).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </p>
            <div className="flex justify-between items-center pr-[1rem]">
              <p className="text-[1.25rem] font-semibold text-[#101828] line-clamp-2">{recentBlogs[0].title}</p>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 17L17 7M17 7H7M17 7V17" stroke="#101828" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-[0.9rem] text-[#667085] line-clamp-3">{recentBlogs[0].excerpt}</p>
            <div className="flex flex-wrap gap-[0.5rem]">
              {recentBlogs[0].tags.map((tag, index) => (
                <span
                  key={index}
                  className={`px-[0.5rem] py-[0.125rem] text-[0.75rem] rounded-[1rem] font-medium ${getRandomColor()}`}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Link>

        <div className="w-full md:w-[50%] flex flex-col gap-[1.5rem]">
          {recentBlogs.slice(1).map((blog) => (
            <Link key={blog._id} to={`/blogs/${blog._id}`} className="flex flex-col md:flex-row gap-[1rem] md:h-[11rem] md:pr-[2rem] cursor-pointer">
              <BlurImage
                src={blog.image}
                alt=""
                sizes="(min-width: 768px) 22vw, 85vw"
                className="w-full md:w-[52.5%] h-[13rem] md:h-full shrink-0"
                imgClassName="object-cover"
              />
              <div className="flex flex-col justify-start pt-1 gap-[0.5rem]">
                <p className="text-[0.75rem] text-[#6941C6] font-medium">
                  {blog.author} • {new Date(blog.date).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
                <div className="flex justify-between items-start gap-[1rem] pr-[1rem]">
                  <p className="text-[1.25rem] md:text-[1rem] font-semibold text-[#101828] line-clamp-2 md:leading-[1.25rem]">{blog.title}</p>
                  <svg className='block md:hidden' width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7 17L17 7M17 7H7M17 7V17" stroke="#101828" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <p className="text-[0.875rem] text-[#667085] line-clamp-2">{blog.excerpt}</p>
                <div className="flex flex-wrap gap-[0.5rem]">
                  {blog.tags.map((tag, index) => (
                    <span
                      key={index}
                      className={`px-[0.5rem] py-[0.125rem] text-[0.7rem] rounded-[1rem] font-medium ${getRandomColor()}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
});

export default RecentBlogs;
