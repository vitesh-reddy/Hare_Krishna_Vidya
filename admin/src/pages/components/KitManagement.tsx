import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '../../TSX-src/components/ui/card';
import { Button } from '../../TSX-src/components/ui/button';
import { Input } from '../../TSX-src/components/ui/input';
import { Textarea } from '../../TSX-src/components/ui/textarea';
import { Label } from '../../TSX-src/components/ui/label';
import { Select } from '../../TSX-src/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../TSX-src/components/ui/table';
import { Plus, Pencil, Trash2, Save, X, ImagePlus, Eye, ToggleLeft, ToggleRight, ArrowLeft, LoaderCircle } from 'lucide-react';
import { useKitsAdmin } from '../../contexts/KitAdminContext';
import imageCompression from 'browser-image-compression';

const KitManagement = () => {
  const { kits, createKit, updateKit, deleteKit, toggleKitActiveStatus, loading, savingKit, deletingKitId, togglingKitIds, fetchKits } = useKitsAdmin();
  useEffect(() => {
    if(!kits.length)
      fetchKits();
  }, [])
  

  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewKit, setPreviewKit] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [kitToDelete, setKitToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image: '',
    items: [],
  });
  const [imageFile, setImageFile] = useState(null);
  const [newItem, setNewItem] = useState('');
  const [editingItemIndex, setEditingItemIndex] = useState(null);

  const handleImageUpload = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please select a valid image file.');
      return;
    }

    try {
      let finalFile = file;

      if (file.size > 200 * 1024) {
        const options = {
          maxSizeMB: 1,
          maxWidthOrHeight: 1024,
          useWebWorker: true,
          initialQuality: 0.8,
        };
        finalFile = await imageCompression(file, options);
        toast.success('Image uploaded.');
      }

      const imageUrl = URL.createObjectURL(finalFile);
      setFormData(prev => ({ ...prev, image: imageUrl }));
      setImageFile(finalFile);
    } catch (error) {
      console.error('Image compression failed:', error);
      toast.error('Failed to process image.');
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Kit name is required');
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error('Valid price is required');
      return;
    }
    if (!formData.category) {
      toast.error('Category is required');
      return;
    }
    if (!formData.image) {
      toast.error('Kit image is required');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return;
    }
    if (formData.items.length === 0) {
      toast.error('At least one item is required');
      return;
    }

    try {
      const kitData = {
        ...formData,
        price: parseFloat(formData.price),
        items: formData.items.filter((item) => item.trim()),
      };

      if (editingId) {
        await updateKit(editingId, kitData, imageFile);
        setEditingId(null);
      } else {
        await createKit(kitData, imageFile);
      }

      setIsCreating(false);
      setFormData({ name: '', description: '', price: '', category: '', image: '', items: [] });
      setImageFile(null);
      setNewItem('');
      setEditingItemIndex(null);
    } catch (error) {
    }
  };

  const handleDeleteClick = (id) => {
    setKitToDelete(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (kitToDelete) {
      await deleteKit(kitToDelete);
      setShowDeleteDialog(false);
      setKitToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setKitToDelete(null);
  };
  
  const componentRef = useRef(null);
  const handleEdit = (kit) => {
    setFormData({
      name: kit.name,
      description: kit.description,
      price: kit.price.toString(),
      category: kit.category,
      image: kit.image,
      items: [...kit.items],
    });
    setEditingId(kit._id);
    setIsCreating(true);
    setImageFile(null);
    if (componentRef.current) 
      setTimeout(() => {
        componentRef.current.scrollIntoView({behavior: "smooth", block: "start"  });
      }, 0);
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingId(null);
    setPreviewKit(null);
    setFormData({ name: '', description: '', price: '', category: '', image: '', items: [] });
    setImageFile(null);
    setNewItem('');
    setEditingItemIndex(null);
  };

  const toggleKitStatus = async (id) => {
    await toggleKitActiveStatus(id);
  };

  const handlePreview = (kit) => {
    setPreviewKit(kit);
  };

  const handleAddItem = () => {
    if (!newItem.trim()) return;
    setFormData({
      ...formData,
      items: [...formData.items, newItem.trim()],
    });
    setNewItem('');
  };

  const handleEditItem = (index) => {
    setEditingItemIndex(index);
    setNewItem(formData.items[index]);
  };

  const handleUpdateItem = () => {
    if (!newItem.trim()) return;
    const updatedItems = [...formData.items];
    updatedItems[editingItemIndex] = newItem.trim();
    setFormData({ ...formData, items: updatedItems });
    setNewItem('');
    setEditingItemIndex(null);
  };

  const handleDeleteItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  if (previewKit) {
    return (
      <div className="space-y-[1.5rem]">
        <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
          <div>
            <Button onClick={() => setPreviewKit(null)} variant="ghost" size="sm" className="-ml-[0.75rem] mb-[0.5rem]">
              <ArrowLeft />
              Close Preview
            </Button>
            <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Kit Preview</h1>
            <p className="mt-[0.375rem] text-[0.9375rem] text-muted">A preview of the card donors see on the Donate Items page.</p>
          </div>
        </div>

        <Card className="mx-auto max-w-[26rem] overflow-hidden rounded-[0.5rem] shadow-lg">
          <div className="relative overflow-hidden">
            <img
              src={previewKit.image}
              alt={previewKit.name}
              className="h-[16rem] w-full object-cover"
            />
            <div className="absolute right-[1rem] top-[1rem] rounded-full bg-[#F97316] px-[0.75rem] py-[0.25rem] text-[0.875rem] font-semibold text-white">
              ₹{Number(previewKit.price).toLocaleString('en-IN')}
            </div>
          </div>
          <CardHeader className="pb-[0.75rem]">
            <span className="w-fit rounded-full bg-cream px-[0.625rem] py-[0.1875rem] text-[0.75rem] font-medium text-secondary-deep">
              {previewKit.category}
            </span>
            <CardTitle className="font-inter text-[1.5rem] text-[#1F2937]">{previewKit.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-[1rem] leading-relaxed text-[#4B5563]">{previewKit.description}</p>
            <div className="mb-[1.5rem]">
              <h4 className="mb-[0.5rem] font-semibold text-[#374151]">What's included:</h4>
              <ul className="space-y-[0.25rem] text-[0.875rem] text-[#4B5563]">
                {previewKit.items.map((item, index) => (
                  <li key={index} className="flex items-center">
                    <span className="mr-[0.5rem] h-[0.5rem] w-[0.5rem] rounded-full bg-[#FBBF24]"></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <Button className="w-full rounded-[0.5rem] bg-[#F97316] hover:bg-[#EA580C]">
              Donate This Kit
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div ref={componentRef} className="flex flex-col gap-[1.5rem]">
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#001b2c]/60 px-[1rem]">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-kit-title" className="w-full max-w-[26rem] rounded-[24px] bg-white p-[1.75rem] shadow-[0_24px_60px_rgba(0,27,44,0.25)]">
            <h3 id="delete-kit-title" className="font-urbanist text-[1.375rem] font-bold text-neutral-foreground">
              Delete this kit?
            </h3>
            <p className="mt-[0.5rem] text-[0.9375rem] text-muted">
              Donors can no longer find it on the Donate Items page. This cannot be undone.
            </p>
            <div className="mt-[1.5rem] flex justify-end gap-[0.5rem]">
              <Button
                variant="outline"
                onClick={cancelDelete}
                disabled={!!deletingKitId}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={!!deletingKitId}
              >
                {deletingKitId && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
                {deletingKitId ? 'Deleting...' : 'Delete Kit'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-[1rem] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Donation Kits</h1>
          <p className="mt-[0.375rem] max-w-[36rem] text-[0.9375rem] text-muted">
            Active kits appear on the Donate Items page of the donor site.
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)} variant="secondary" className="self-start sm:self-auto">
          <Plus />
          New Kit
        </Button>
      </header>

      <Card>
        <CardContent className="p-[0.75rem] sm:p-[1.25rem]">
          {isCreating && (
            <div className="mb-[1.5rem] rounded-[20px] bg-cream p-[1.25rem] sm:p-[1.5rem]">
              <h3 className="mb-[1.25rem] font-urbanist text-[1.25rem] font-bold text-neutral-foreground">
                {editingId ? 'Edit Kit' : 'Create New Kit'}
              </h3>

              <div className="mb-[1rem]">
                <Label htmlFor="kit-image">Kit Image</Label>
                <div className="mt-[0.25rem]">
                  {formData.image ? (
                    <div className="relative w-fit">
                      <img
                        src={formData.image}
                        alt="Kit"
                        className="h-[12rem] w-[18rem] max-w-full rounded-[18px] object-cover"
                      />
                      <Button
                        size="icon"
                        variant="danger"
                        className="absolute right-[0.5rem] top-[0.5rem]"
                        aria-label="Remove kit image"
                        onClick={() => {
                          setFormData({ ...formData, image: '' });
                          setImageFile(null);
                        }}
                      >
                        <X />
                      </Button>
                    </div>
                  ) : (
                    <label className="block cursor-pointer rounded-[18px] border-2 border-dashed border-cream-dark bg-white p-[1.5rem] transition-colors hover:border-accent focus-within:ring-2 focus-within:ring-primary-background focus-within:ring-offset-2">
                      <div className="text-center">
                        <div className="mx-auto mb-[0.5rem] flex h-[2.75rem] w-[2.75rem] items-center justify-center rounded-full bg-cream text-secondary-deep">
                          <ImagePlus className="h-[1.25rem] w-[1.25rem]" />
                        </div>
                        <p className="font-medium text-neutral-foreground">Click to upload kit image</p>
                        <p className="mt-[0.125rem] text-[0.8125rem] text-muted">Upload less than 5MB</p>
                      </div>
                      <input
                        id="kit-image"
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
                </div>
              </div>

              <div className="mb-[1rem] grid grid-cols-1 gap-[1rem] md:grid-cols-3">
                <div>
                  <Label htmlFor="name">Kit Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Kit name"
                  />
                </div>
                <div>
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label id="category-label" htmlFor="category">Category</Label>
                  <Select
                    id="category"
                    labelledBy="category-label"
                    value={formData.category}
                    onChange={(category) => setFormData({ ...formData, category })}
                    options={[
                      { value: '', label: 'Select category' },
                      { value: 'Food', label: 'Food' },
                      { value: 'Education', label: 'Education' },
                      { value: 'Health', label: 'Health' },
                      { value: 'Clothing', label: 'Clothing' },
                    ]}
                  />
                </div>
              </div>

              <div className="mb-[1rem]">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Kit description"
                  rows={3}
                />
              </div>

              <div className="mb-[1.25rem]">
                <Label htmlFor="item">Add Item</Label>
                <div className="mb-[0.75rem] flex flex-wrap gap-[0.5rem]">
                  <Input
                    id="item"
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    placeholder="Enter item (e.g., Rice - 5kg)"
                    className="min-w-[12rem] flex-1"
                  />
                  {editingItemIndex !== null ? (
                    <>
                      <Button onClick={handleUpdateItem} variant="secondary" className="h-[2.75rem]">
                        <Save />
                        Update
                      </Button>
                      <Button
                        onClick={() => {
                          setEditingItemIndex(null);
                          setNewItem('');
                        }}
                        variant="outline"
                        className="h-[2.75rem]"
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button onClick={handleAddItem} variant="outline" className="h-[2.75rem]">
                      <Plus />
                      Add
                    </Button>
                  )}
                </div>
                {formData.items.length > 0 && (
                  <ul className="divide-y divide-[#F1ECE4] overflow-hidden rounded-[16px] bg-white">
                    {formData.items.map((item, index) => (
                      <li key={index} className="flex items-center justify-between gap-[0.75rem] px-[1rem] py-[0.5rem]">
                        <span className="flex items-center gap-[0.5rem] text-[0.875rem]">
                          <span className="h-[0.5rem] w-[0.5rem] shrink-0 rounded-full bg-accent" aria-hidden="true"></span>
                          {item}
                        </span>
                        <div className="flex gap-[0.375rem]">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleEditItem(index)}
                            aria-label={`Edit item ${item}`}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            size="icon"
                            variant="danger"
                            onClick={() => handleDeleteItem(index)}
                            aria-label={`Delete item ${item}`}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-[0.5rem]">
                <Button onClick={handleSave} variant="secondary" disabled={savingKit}>
                  {savingKit ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Save />}
                  {savingKit ? 'Saving...' : 'Save Kit'}
                </Button>
                <Button
                  onClick={() =>
                    handlePreview({
                      ...formData,
                      _id: editingId || Date.now(),
                      active: true,
                      price: parseFloat(formData.price) || 0,
                    })
                  }
                  variant="outline"
                >
                  <Eye />
                  Preview
                </Button>
                <Button onClick={handleCancel} variant="outline">
                  <X />
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {loading && <p role="status" className="sr-only">Loading donation kits</p>}
          <Table className="max-md:block">
            <TableHeader className="max-md:hidden">
              <TableRow>
                <TableHead className="w-[34%]">Kit</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="max-md:block">
              {loading && [0, 1, 2, 3, 4].map((row) => (
                <TableRow key={`skeleton-${row}`} aria-hidden="true" className="animate-appear hover:bg-transparent max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                  <TableCell className="max-md:col-span-2 max-md:p-0">
                    <div className="flex items-center gap-[0.875rem]">
                      <div className="h-[3rem] w-[3rem] shrink-0 animate-pulse rounded-[12px] bg-cream" />
                      <div className="min-w-0 flex-1 space-y-[0.5rem]">
                        <div className="h-[0.875rem] w-[10rem] max-w-full animate-pulse rounded-full bg-[#EEE9E2]" />
                        <div className="h-[0.75rem] w-[14rem] max-w-full animate-pulse rounded-full bg-[#F3EFE9]" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-md:hidden"><div className="h-[0.75rem] w-[4.5rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:hidden"><div className="ml-auto h-[0.875rem] w-[3.5rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:hidden"><div className="h-[1.375rem] w-[4rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:p-0 max-md:pl-[3.875rem]"><div className="h-[2rem] w-[6rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:p-0">
                    <div className="flex justify-end gap-[0.375rem]">
                      {[0, 1, 2].map((action) => (
                        <div key={action} className="h-[2.25rem] w-[2.25rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && kits.map((kit) => (
                <TableRow key={kit._id} className="max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                  <TableCell className="max-md:col-span-2 max-md:col-start-1 max-md:row-start-1 max-md:p-0">
                    <div className="flex items-center gap-[0.875rem]">
                      <img
                        src={kit.image}
                        alt={kit.name}
                        className="h-[3rem] w-[3rem] shrink-0 rounded-[12px] bg-cream object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug">{kit.name}</p>
                        <p className="mt-[0.125rem] line-clamp-1 text-[0.8125rem] text-muted max-md:hidden">{kit.description}</p>
                        <p className="mt-[0.125rem] text-[0.8125rem] text-muted md:hidden">
                          {kit.category}, ₹{Number(kit.price).toLocaleString('en-IN')}, {kit.items.length} items
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted max-md:hidden">{kit.category}</TableCell>
                  <TableCell className="text-right font-urbanist text-[1rem] font-bold tabular-nums max-md:hidden">₹{Number(kit.price).toLocaleString('en-IN')}</TableCell>
                  <TableCell className="max-md:hidden">
                    <span className="whitespace-nowrap rounded-full bg-[#E7EEF3] px-[0.625rem] py-[0.1875rem] text-[0.75rem] font-medium text-primary-blue">
                      {kit.items.length} items
                    </span>
                  </TableCell>
                  <TableCell className="max-md:col-start-1 max-md:row-start-2 max-md:p-0 max-md:pl-[3.875rem]">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleKitStatus(kit._id)}
                      disabled={togglingKitIds.includes(kit._id)}
                      aria-busy={togglingKitIds.includes(kit._id)}
                      className={`h-[2rem] border-0 px-[0.75rem] disabled:opacity-70 ${
                        kit.active
                          ? 'bg-[#E7F5EC] text-[#1F6B43] hover:bg-[#D3EDDD]'
                          : 'bg-[#EFEDEA] text-[#5f5f5f] hover:bg-[#E4E1DC]'
                      }`}
                    >
                      {togglingKitIds.includes(kit._id)
                        ? <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                        : kit.active ? <ToggleRight /> : <ToggleLeft />}
                      {kit.active ? 'Active' : 'Inactive'}
                      {togglingKitIds.includes(kit._id) && <span className="sr-only">, updating</span>}
                    </Button>
                  </TableCell>
                  <TableCell className="max-md:col-start-2 max-md:row-start-2 max-md:self-center max-md:p-0">
                    <div className="flex justify-end gap-[0.375rem]">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handlePreview(kit)}
                        aria-label={`Preview ${kit.name}`}
                      >
                        <Eye />
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleEdit(kit)}
                        aria-label={`Edit ${kit.name}`}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        size="icon"
                        variant="danger"
                        onClick={() => handleDeleteClick(kit._id)}
                        aria-label={`Delete ${kit.name}`}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default KitManagement;