import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '../../TSX-src/components/ui/card';
import { Button } from '../../TSX-src/components/ui/button';
import { Input } from '../../TSX-src/components/ui/input';
import { Label } from '../../TSX-src/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../TSX-src/components/ui/table';
import { Plus, Pencil, Trash2, Save, X, Eye, ImagePlus, ArrowLeft, User, Tag, Mail, Copy, ChevronLeft, ChevronRight, ToggleLeft, ToggleRight, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useBlogsAdmin } from '../../contexts/BlogAdminContext';
import Loader from '../../components/common/Loader';
import imageCompression from 'browser-image-compression';
import BlogEditor from './BlogEditor';
import dayjs from 'dayjs';

const BlogManagement = () => {
  const { posts, totalBlogsCount, createBlog, updateBlog, deleteBlog, toggleBlogStatus, loading, savingBlog, deletingBlogId, togglingBlogIds, fetchBlogs, subscribers, fetchSubscribers } = useBlogsAdmin();
  const editorRef = useRef(null);
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;


  const postsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(totalBlogsCount / postsPerPage) || 1;

  useEffect(() => {
    fetchBlogs(currentPage, postsPerPage);
  }, [currentPage]);

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewPost, setPreviewPost] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showSubscribers, setShowSubscribers] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    excerpt: '',
    content: '',
    image: '',
    tags: [],
  });
  const [imageFile, setImageFile] = useState(null);
  const [tagInput, setTagInput] = useState('');

  const validateForm = () => {
    if (!formData.title.trim()) {
      toast.error('Title is required.');
      return false;
    }
    if (!formData.author.trim()) {
      toast.error('Author is required.');
      return false;
    }
    if (!formData.content.trim()) {
      toast.error('Content is required.');
      return false;
    }
    if (!formData.image.trim()) {
      toast.error('An image is required.');
      return false;
    }
    return true;
  };

  const handleImageUpload = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }

    try {
      toast.loading('Uploading image...');
      let compressedFile = file;

      if (file.size > 200 * 1024) {
        const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          initialQuality: 0.8,
        };
        compressedFile = await imageCompression(file, options);
      }

      const formDataToUpload = new FormData();
      formDataToUpload.append('file', compressedFile);
      formDataToUpload.append('upload_preset', uploadPreset);
      formDataToUpload.append('cloud_name', cloudName);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formDataToUpload,
      });
      
      const result = await response.json();
      if (result.secure_url) {
        setFormData(prev => ({ ...prev, image: result.secure_url }));
        toast.dismiss();
        toast.success('Image uploaded.');
      } else {
        throw new Error('Image upload failed');
      }
    } catch (error) {
      toast.dismiss();
      toast.error('Image upload failed. Please try again.');
      console.error('Image upload failed:', error);
      toast.error('Failed to upload image to Cloudinary.');
    }
  };

  const addTag = () => {
    if(formData.tags.length >= 3) {
      toast.error('You can only add up to 3 tags.');
      return;
    }
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const blogData = { ...formData };
      if (editingId) {
        console.log(updateBlog)
        await updateBlog(editingId, blogData, currentPage, postsPerPage);
        setEditingId(null);
      } else {
        await createBlog(blogData, currentPage, postsPerPage);
      }
      setIsCreating(false);
      setFormData({
        title: '',
        author: '',
        excerpt: '',
        content: '',
        image: '',
        tags: [],
      });
      setImageFile(null);
      setTagInput('');
    } catch (error) {
    }
  };

  const handleDeleteClick = (id) => {
    setPostToDelete(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (postToDelete) {
      await deleteBlog(postToDelete, currentPage, postsPerPage);
      setShowDeleteDialog(false);
      setPostToDelete(null);
    }
  }; 

  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setPostToDelete(null);
  };

  const handleEdit = (post) => {
    setFormData({
      title: post.title,
      author: post.author,
      excerpt: post.excerpt || '',
      content: post.content || '',
      image: post.image || '',
      tags: post.tags || [],
    });
    setEditingId(post._id);
    setIsCreating(true);
    setImageFile(null);
    setTagInput('');
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setPreviewPost(null);
    setFormData({
      title: '',
      author: '',
      excerpt: '',
      content: '',
      image: '',
      tags: [],
    });
    setImageFile(null);
    setTagInput('');
  };

  const handlePreview = (post) => {
    setPreviewPost(post);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderPagination = () => {
    const pages = [];
    const maxVisiblePages = 6;
    const siblingCount = 1;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
              currentPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
            }`}
            disabled={currentPage === i}
          >
            {i}
          </button>
        );
      }
    } else {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
            currentPage === 1 ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
          }`}
          disabled={currentPage === 1}
        >
          1
        </button>
      );
      if (totalPages > 1) {
        pages.push(
          <button
            key={2}
            onClick={() => handlePageChange(2)}
            className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
              currentPage === 2 ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
            }`}
            disabled={currentPage === 2}
          >
            2
          </button>
        );
      }

      const leftSiblingIndex = Math.max(3, currentPage - siblingCount);
      const rightSiblingIndex = Math.min(totalPages - 2, currentPage + siblingCount);

      if (leftSiblingIndex > 3) {
        pages.push(<span key="start-ellipsis" className="mx-[0.125rem] px-[0.25rem] text-[0.875rem] text-muted">...</span>);
      }

      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        if (i > 2 && i < totalPages - 1) {
          pages.push(
            <button
              key={i}
              onClick={() => handlePageChange(i)}
              className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                currentPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
              }`}
              disabled={currentPage === i}
            >
              {i}
            </button>
          );
        }
      }

      if (rightSiblingIndex < totalPages - 2) {
        pages.push(<span key="end-ellipsis" className="mx-[0.125rem] px-[0.25rem] text-[0.875rem] text-muted">...</span>);
      }

      for (let i = Math.max(totalPages - 1, rightSiblingIndex + 1); i <= totalPages; i++) {
        if (i > 2) {
          pages.push(
            <button
              key={i}
              onClick={() => handlePageChange(i)}
              className={`mx-[0.125rem] h-[2.25rem] min-w-[2.25rem] rounded-full px-[0.5rem] text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background ${
                currentPage === i ? 'bg-primary-background text-white' : 'text-primary-blue hover:bg-cream'
              }`}
              disabled={currentPage === i}
            >
              {i}
            </button>
          );
        }
      }
    }

    return pages;
  };

  if (previewPost) {
    return (
      <div className="w-full pb-[3rem] text-[#1f1f1f]">
        <div className="mb-[1rem] flex flex-wrap items-center justify-between gap-[0.75rem]">
          <Button variant="outline" onClick={() => setPreviewPost(null)}>
            <ArrowLeft />
            Back to Blogs
          </Button>
          <p className="text-[0.875rem] text-muted">This is how the post reads on the donor site.</p>
        </div>

        <div className="relative flex min-h-[24rem] items-center justify-center overflow-hidden rounded-[40px] bg-[#001b2c] text-center font-playfair text-white sm:min-h-[30rem]">
          {previewPost.image && (
            <img src={previewPost.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 px-[1.5rem] py-[3rem]">
            <h1 className="mx-auto w-full text-[1.75rem] font-bold leading-tight sm:w-[80%] md:text-[2.25rem] lg:text-[2.5rem]">
              {previewPost.title}
            </h1>
            {previewPost.excerpt && (
              <p className="mx-auto mt-[0.5rem] w-full text-[1rem] sm:w-[80%] lg:text-[1.125rem]">
                {previewPost.excerpt}
              </p>
            )}
            <div className="mt-[0.75rem] text-[0.875rem] opacity-90">
              <p className="flex flex-wrap items-center justify-center gap-x-[1rem] gap-y-[0.5rem] text-[0.8125rem] leading-[1rem] md:text-[0.9375rem]">
                <span className="flex items-center gap-[0.5rem]">
                  <img loading="lazy" src="/assets/Profile Icon.svg" alt="" draggable={false} />
                  By {previewPost.author}
                </span>
                <span className="flex items-center gap-[0.5rem]">
                  <img loading="lazy" src="/assets/Calendar Icon.svg" alt="" draggable={false} />
                  {new Date(previewPost.date).toLocaleDateString('en-US', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div
          className="mx-auto mt-[2rem] w-full max-w-[48rem] rounded-[24px] bg-white p-[1.5rem] font-playfair text-[1rem] shadow-custom-mission-vision sm:p-[2.5rem] [&_a]:text-[#1d4ed8] [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: previewPost.content }}
        />

        <div className="fixed bottom-[1.5rem] right-[1.5rem] z-50 hidden md:block">
          <Button
            onClick={() => setPreviewPost(null)}
            size="icon"
            aria-label="Back to Blogs"
            className="h-[3.5rem] w-[3.5rem] shadow-[0_12px_30px_rgba(0,27,44,0.3)] [&_svg]:size-[1.5rem]"
          >
            <ArrowLeft />
          </Button>
        </div>
      </div>
    );
  }

  if (isCreating) {
    return (
      <div className="pb-[3rem]">
        <div className="sticky top-[4.5rem] z-20 mb-[1.5rem] rounded-full bg-white/95 px-[0.75rem] py-[0.5rem] shadow-custom-mission-vision backdrop-blur-sm lg:top-[1rem]">
          <div className="flex items-center justify-between gap-[0.75rem]">
            <div className="flex min-w-0 items-center gap-[0.5rem] sm:gap-[0.75rem]">
              <Button
                variant="ghost"
                onClick={handleCancel}
              >
                <ArrowLeft />
                Back
              </Button>
              <div className="hidden h-[1.5rem] w-px bg-border-light sm:block" />
              <h1 className="truncate font-urbanist text-[1.125rem] font-bold text-neutral-foreground sm:text-[1.25rem]">
                {editingId ? 'Edit Story' : 'Write a Story'}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-[0.75rem]">
              {!editingId && (
                <span className="hidden text-[0.8125rem] text-muted md:inline">Saved as a draft. Publish it from the list.</span>
              )}
              <Button
                onClick={handleSave}
                variant="secondary"
                disabled={savingBlog}
              >
                {savingBlog ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Save />}
                {savingBlog ? 'Saving...' : 'Save Blog'}
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[52rem] space-y-[1.5rem]">
            {formData.image ? (
              <div className="relative">
                <img
                  src={formData.image}
                  alt="Cover"
                  className="h-[14rem] w-full rounded-[24px] object-cover shadow-custom-mission-vision sm:h-[20rem]"
                />
                <Button
                  size="sm"
                  variant="danger"
                  className="absolute right-[1rem] top-[1rem]"
                  onClick={() => {
                    setFormData({ ...formData, image: '' });
                    setImageFile(null);
                  }}
                >
                  <X />
                  Remove Cover
                </Button>
              </div>
            ) : (
              <label className="group block cursor-pointer rounded-[24px] border-2 border-dashed border-cream-dark bg-white p-[2.5rem] transition-colors hover:border-accent hover:bg-cream/50 focus-within:ring-2 focus-within:ring-primary-background focus-within:ring-offset-2">
                <div className="text-center">
                  <div className="mx-auto mb-[1rem] flex h-[3.5rem] w-[3.5rem] items-center justify-center rounded-full bg-cream text-secondary-deep">
                    <ImagePlus className="h-[1.5rem] w-[1.5rem]" />
                  </div>
                  <p className="font-urbanist text-[1.25rem] font-bold text-neutral-foreground">Add a cover image</p>
                  <p className="mt-[0.25rem] text-[0.875rem] text-muted">Choose an image from your computer</p>
                  <p className="mt-[0.5rem] text-[0.8125rem] text-muted">Recommended: 1600 x 900 pixels</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                  className="sr-only"
                />
              </label>
            )}

            <BlogEditor
              ref={editorRef}
              title={formData.title}
              content={formData.content}
              excerpt={formData.excerpt}
              onTitleChange={(title) => setFormData({ ...formData, title })}
              onContentChange={(content) => setFormData({ ...formData, content })}
              onExcerptChange={(excerpt) => setFormData({ ...formData, excerpt })}
            />

            <section className="rounded-[24px] bg-white p-[1.5rem] shadow-custom-mission-vision sm:p-[2rem]">
                <div className="mb-[1.5rem]">
                  <h3 className="font-urbanist text-[1.25rem] font-bold text-neutral-foreground">Story Settings</h3>
                  <p className="mt-[0.25rem] text-[0.875rem] text-muted">Who wrote it, and up to 3 tags shown with the post</p>
                </div>
                <div className="grid grid-cols-1 gap-[1.5rem] md:grid-cols-2">
                  <div>
                    <Label htmlFor="author" className="flex items-center gap-[0.5rem]">
                      <User className="h-[1rem] w-[1rem] text-muted" />
                      Author
                    </Label>
                    <Input
                      id="author"
                      value={formData.author}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                      placeholder="Enter author name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tags" className="flex items-center gap-[0.5rem]">
                      <Tag className="h-[1rem] w-[1rem] text-muted" />
                      Tags
                    </Label>
                    <div className="mb-[0.75rem] flex gap-[0.5rem]">
                      <Input
                        id="tags"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        placeholder="Add a tag"
                        onKeyPress={(e) => e.key === 'Enter' && addTag()}
                      />
                      <Button type="button" onClick={addTag} variant="outline" className="h-[2.75rem]">
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-[0.5rem]">
                      {formData.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="flex items-center gap-[0.375rem] rounded-full bg-cream py-[0.25rem] pl-[0.75rem] pr-[0.375rem] text-[0.8125rem] font-medium text-secondary-deep"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            aria-label={`Remove tag ${tag}`}
                            className="rounded-full p-[0.125rem] hover:bg-cream-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background"
                          >
                            <X className="h-[0.875rem] w-[0.875rem]" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
            </section>
        </div>
      </div>
    );
  }

  const handleViewSubscribers = async () => {
    setShowSubscribers(true);    
    try {
      await fetchSubscribers();      
    } catch (error) {      
      setShowSubscribers(false);
    }
  }
  const handleCloseViewSubscribers = () => setShowSubscribers(false)

  return (
    <div className="flex flex-col gap-[1.5rem]">
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#001b2c]/60 px-[1rem]">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-blog-title" className="w-full max-w-[26rem] rounded-[24px] bg-white p-[1.75rem] shadow-[0_24px_60px_rgba(0,27,44,0.25)]">
            <h3 id="delete-blog-title" className="font-urbanist text-[1.375rem] font-bold text-neutral-foreground">
              Delete this blog post?
            </h3>
            <p className="mt-[0.5rem] text-[0.9375rem] text-muted">
              It is removed from the admin and from the donor site. This cannot be undone.
            </p>
            <div className="mt-[1.5rem] flex justify-end gap-[0.5rem]">
              <Button
                variant="outline"
                onClick={cancelDelete}
                disabled={!!deletingBlogId}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={!!deletingBlogId}
              >
                {deletingBlogId && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
                {deletingBlogId ? 'Deleting...' : 'Delete Post'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {showSubscribers && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#001b2c]/60 px-[1rem] backdrop-blur-sm"
          onClick={handleCloseViewSubscribers}
          role="dialog"
          aria-modal="true"
          aria-labelledby="subscribers-title"
          tabIndex={-1}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[80vh] w-full max-w-[30rem] overflow-y-auto rounded-[28px] bg-white p-[1.5rem] shadow-[0_24px_60px_rgba(0,27,44,0.3)] sm:p-[1.75rem]"
          >
            <Button
              variant="outline"
              size="icon"
              onClick={handleCloseViewSubscribers}
              className="absolute right-[1rem] top-[1rem]"
              aria-label="Close dialog"
            >
              <X />
            </Button>

            <div className="mb-[1.25rem] flex items-center gap-[0.75rem] pr-[3rem]">
              <div className="flex h-[2.75rem] w-[2.75rem] items-center justify-center rounded-full bg-cream text-secondary-deep">
                <Mail className="h-[1.25rem] w-[1.25rem]" />
              </div>
              <div>
                <h2 id="subscribers-title" className="font-urbanist text-[1.5rem] font-bold text-neutral-foreground">
                  Blog Subscribers
                </h2>
                <p className="text-[0.8125rem] text-muted">Total subscribers: {subscribers?.length || 0}</p>
              </div>
            </div>

            <div className="mb-[1rem] flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const emails = subscribers.map(s => s.email).join(', ');
                  navigator.clipboard.writeText(emails);
                  toast.success('All emails copied to clipboard!');
                }}
              >
                <Copy />
                Copy All Emails
              </Button>
            </div>

            <div className="overflow-hidden rounded-[18px] border border-[#F1ECE4] bg-neutral-background">
              {subscribers ? (
                <ul className="divide-y divide-[#F1ECE4]">
                  {subscribers.length > 0 ? (
                    subscribers.map(({ email, _id, subscribedAt }) => (
                      <li key={_id}>
                        <button
                          type="button"
                          title="Click to copy"
                          className="flex w-full items-center justify-between gap-[1rem] px-[1rem] py-[0.875rem] text-left transition-colors hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-background"
                          onClick={() => {
                            navigator.clipboard.writeText(email);
                            toast.success('Email copied to clipboard!');
                          }}
                        >
                          <span className="truncate text-[0.875rem] font-medium text-neutral-foreground">
                            {email}
                          </span>
                          <span className="whitespace-nowrap text-[0.75rem] text-muted">
                            {dayjs(subscribedAt).fromNow()}
                          </span>
                        </button>
                      </li>
                    ))
                  ) : (
                    <li className="p-[2rem] text-center text-[0.875rem] text-muted">
                      No subscribers found
                    </li>
                  )}
                </ul>
              ) : (
                <Loader size="inline" label="Loading subscribers" />
              )}
            </div>
            <p className="pt-[1rem] text-center text-[0.75rem] text-muted">Select an email to copy it.</p>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-[1rem] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Blogs</h1>
          <p className="mt-[0.375rem] max-w-[36rem] text-[0.9375rem] text-muted">
            Published posts appear on the Blogs page of the donor site. Drafts stay here until you publish them.
          </p>
        </div>
        <div className="flex flex-wrap gap-[0.5rem]">
          <Button
            onClick={handleViewSubscribers}
          >
            <Mail />
            View Subscribers
          </Button>
          <Button
            onClick={() => setIsCreating(true)}
            variant="secondary"
          >
            <Plus />
            Write New Story
          </Button>
        </div>
      </header>

      <Card>
        <CardContent className="p-[0.75rem] sm:p-[1.25rem]">
          {loading && <p role="status" className="sr-only">Loading blog posts</p>}
          <Table className="max-md:block">
            <TableHeader className="max-md:hidden">
              <TableRow>
                <TableHead className="w-[42%]">Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Created at</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="max-md:block">
              {loading && [0, 1, 2, 3, 4].map((row) => (
                <TableRow key={`skeleton-${row}`} aria-hidden="true" className="animate-appear hover:bg-transparent max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                  <TableCell className="max-md:col-span-2 max-md:p-0">
                    <div className="flex items-center gap-[0.875rem]">
                      <div className="h-[3rem] w-[4.25rem] shrink-0 animate-pulse rounded-[12px] bg-cream" />
                      <div className="h-[0.875rem] w-[14rem] max-w-full animate-pulse rounded-full bg-[#EEE9E2]" />
                    </div>
                  </TableCell>
                  <TableCell className="max-md:hidden"><div className="h-[0.75rem] w-[8rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:hidden"><div className="h-[0.75rem] w-[5.5rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:p-0 max-md:pl-[5.125rem]"><div className="h-[2rem] w-[6.5rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:p-0">
                    <div className="flex justify-end gap-[0.375rem]">
                      {[0, 1, 2].map((action) => (
                        <div key={action} className="h-[2.25rem] w-[2.25rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && posts.map((post) => (
                <TableRow key={post._id} className="max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                  <TableCell className="max-md:col-span-2 max-md:col-start-1 max-md:row-start-1 max-md:p-0">
                    <div className="flex items-center gap-[0.875rem]">
                      <img
                        src={post.image}
                        alt=""
                        loading="lazy"
                        className="h-[3rem] w-[4.25rem] shrink-0 rounded-[12px] bg-cream object-cover"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-2 font-semibold leading-snug">{post.title}</p>
                        <p className="mt-[0.125rem] text-[0.8125rem] text-muted md:hidden">
                          {new Date(post.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted max-md:hidden">
                    {post.author.slice(0, 30)}
                    {post.author.length > 30 && <span>...</span>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted max-md:hidden">
                    {new Date(post.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </TableCell>
                  <TableCell className="max-md:col-start-1 max-md:row-start-2 max-md:p-0 max-md:pl-[5.125rem]">
                    <Button
                      size="sm"
                      variant="outline"
                      className={`h-[2rem] border-0 px-[0.75rem] disabled:opacity-70 ${
                        post.status === 'Published'
                          ? 'bg-[#E7F5EC] text-[#1F6B43] hover:bg-[#D3EDDD]'
                          : 'bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
                      }`}
                      onClick={() => toggleBlogStatus(post._id, currentPage, postsPerPage)}
                      disabled={togglingBlogIds.includes(post._id)}
                      aria-busy={togglingBlogIds.includes(post._id)}
                    >
                      {togglingBlogIds.includes(post._id)
                        ? <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                        : post.status === 'Published' ? <ToggleRight /> : <ToggleLeft />}
                      {post.status}
                      {togglingBlogIds.includes(post._id) && <span className="sr-only">, updating</span>}
                    </Button>
                  </TableCell>
                  <TableCell className="max-md:col-start-2 max-md:row-start-2 max-md:self-center max-md:p-0">
                    <div className="flex justify-end gap-[0.375rem]">
                      <Button size="icon" variant="outline" onClick={() => handlePreview(post)} aria-label={`Preview ${post.title}`}>
                        <Eye />
                      </Button>
                      <Button size="icon" variant="outline" onClick={() => handleEdit(post)} aria-label={`Edit ${post.title}`}>
                        <Pencil />
                      </Button>
                      <Button
                        size="icon"
                        variant="danger"
                        onClick={() => handleDeleteClick(post._id)}
                        aria-label={`Delete ${post.title}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <nav aria-label="Blog pages" className="flex items-center justify-between gap-[0.5rem] border-t border-[#F1ECE4] px-[0.25rem] pt-[1rem] sm:px-[0.5rem]">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
            >
              <ChevronLeft />
              Previous
            </Button>
            <div className="flex flex-wrap justify-center">{renderPagination()}</div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || loading}
            >
              Next
              <ChevronRight />
            </Button>
          </nav>
        </CardContent>
      </Card>
    </div>
  );
};

export default BlogManagement;