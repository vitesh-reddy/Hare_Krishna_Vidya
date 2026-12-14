import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';

const BlogAdminContext = createContext();
export const useBlogsAdmin = () => useContext(BlogAdminContext);

export const BlogAdminProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [totalBlogsCount, setTotalBlogsCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [publishedBlogsCount, setPublishedBlogsCount] = useState(-1);
  const [subscribers, setSubscribers] = useState([]);
  const [savingBlog, setSavingBlog] = useState(false);
  const [deletingBlogId, setDeletingBlogId] = useState(null);
  const [togglingBlogIds, setTogglingBlogIds] = useState([]);

  const blogCache = useRef({});

  const fetchPublishedBlogsCount = useCallback(async () => {
    try {
      const response = await axiosInstance.get('/blogs/published-count');
      setPublishedBlogsCount(response.data.count);
    } catch (error) {
      toast.error('Failed to fetch Published Blogs.');
    }
  }, []);

  useEffect(() => {
    if (publishedBlogsCount === -1) fetchPublishedBlogsCount();  
  }, []);

  const fetchBlogs = useCallback(async (page = 1, limit = 10, showLoader = true) => {
    const cacheKey = `${page}-${limit}`;
    
    if (blogCache.current[cacheKey]) {
      const cached = blogCache.current[cacheKey];
      setPosts(cached.blogs);
      setTotalBlogsCount(cached.totalCount);
      return;
    }

    if (showLoader) setLoading(true);
    try {
      const response = await axiosInstance.get('/blogs/all', {
        params: { page, limit }
      });

      const blogs = response.data.blogs;
      const totalCount = response.data.totalCount;

      blogCache.current[cacheKey] = { blogs, totalCount };

      setPosts(blogs);
      setTotalBlogsCount(totalCount);
    } catch (error) {
      toast.error('Failed to fetch blog posts.');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  const invalidateCache = () => {
    blogCache.current = {};
  };

  const createBlog = async (data, page, limit) => {
    setSavingBlog(true);
    try {
      await axiosInstance.post('/blogs/create', data);

      toast.success('Blog post created successfully.');
      invalidateCache();
      await fetchBlogs(page, limit, false);
    } catch (error) {
      toast.error('Failed to create blog post.');
      throw error;
    } finally {
      setSavingBlog(false);
    }
  };

  const updateBlog = async (id, data, page, limit) => {
    setSavingBlog(true);
    try {
      await axiosInstance.put(`/blogs/update/${id}`, data);
      toast.success('Blog post updated successfully.');
      invalidateCache();
      await fetchBlogs(page, limit, false);
    } catch (error) {
      console.log(error)
      throw error;
    } finally {
      setSavingBlog(false);
    }
  };

  const deleteBlog = async (id, page, limit) => {
    setDeletingBlogId(id);
    try {
      await axiosInstance.delete(`/blogs/delete/${id}`);
      toast.success('Blog post deleted successfully.');

      invalidateCache();
      await fetchBlogs(page, limit, false);
    } catch (error) {
      toast.error('Failed to delete blog post.');
    } finally {
      setDeletingBlogId(null);
    }
  };

  const toggleBlogStatus = async (id, page, limit) => {
    setTogglingBlogIds((prevIds) => [...prevIds, id]);
    try {
      const response = await axiosInstance.patch(`/blogs/toggle-status/${id}`);
      toast.success('Blog status updated.');

      invalidateCache();
      const updatedBlog = response.data?.item;
      if (updatedBlog?._id === id) {
        setPosts((prevPosts) =>
          prevPosts.map((post) => (post._id === id ? { ...post, status: updatedBlog.status } : post))
        );
      } else {
        setPosts((prevPosts) =>
          prevPosts.map((post) =>
            post._id === id ? { ...post, status: post.status === 'Published' ? 'Draft' : 'Published' } : post
          )
        );
        await fetchBlogs(page, limit, false);
      }
    } catch (error) {
      toast.error('Failed to update blog status.');
    } finally {
      setTogglingBlogIds((prevIds) => prevIds.filter((blogId) => blogId !== id));
    }
  };

  const fetchSubscribers = async () => {
    if(subscribers.length) return;
    try {
      const res = await axiosInstance.get('/blogs/subscribers');
      setSubscribers(res.data);
    } catch (error) {
      toast.error('Faild to fetch Subscribers');            
    }
  }

  return (
    <BlogAdminContext.Provider
      value={{
        posts,
        totalBlogsCount,
        publishedBlogsCount,
        subscribers,        
        fetchBlogs,
        createBlog,
        updateBlog,
        deleteBlog,
        toggleBlogStatus,
        fetchSubscribers,
        loading,
        savingBlog,
        deletingBlogId,
        togglingBlogIds,
      }}
    >
      {children}
    </BlogAdminContext.Provider>
  );
};
