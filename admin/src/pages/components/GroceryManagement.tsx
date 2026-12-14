import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent } from '../../TSX-src/components/ui/card';
import { Button } from '../../TSX-src/components/ui/button';
import { Input } from '../../TSX-src/components/ui/input';
import { Textarea } from '../../TSX-src/components/ui/textarea';
import { Label } from '../../TSX-src/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../TSX-src/components/ui/table';
import { Plus, Pencil, Trash2, Save, X, ImagePlus, ToggleLeft, ToggleRight, Eye, Users, ArrowLeft, LoaderCircle } from 'lucide-react';
import { useGroceryItemsAdmin } from '../../contexts/GroceryItemAdminContext';
import imageCompression from 'browser-image-compression';

const GroceryManagement = () => {
  const { groceryItems, createGroceryItem, updateGroceryItem, deleteGroceryItem, toggleGroceryActiveStatus, loading, savingGroceryItem, deletingGroceryItemId, togglingGroceryItemIds, fetchGroceryItems } = useGroceryItemsAdmin();
  useEffect(() => {
    if(!groceryItems.length)
      fetchGroceryItems();
    console.log("Grocery Management Rendered");
  }, [])

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    image: '',
    description: '',
    serves: '',
    active: true,
  });
  const [imageFile, setImageFile] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);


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

  const componentRef = useRef(null);
  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      price: item.price,
      image: item.image,
      description: item.description,
      serves: item.serves,
      active: item.active,
    });
    setEditingId(item._id);
    setIsEditing(true);
    setImageFile(null);
    if (componentRef.current) 
      setTimeout(() => {
        componentRef.current.scrollIntoView({behavior: "smooth", block: "start"  });
      }, 0);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Item name is required');
      return;
    }
    if (!formData.price || formData.price <= 0) {
      toast.error('Valid price is required');
      return;
    }
    if (!formData.image) {
      toast.error('Item image is required');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Description is required');
      return;
    }
    if (!formData.serves.trim()) {
      toast.error('serves information is required');
      return;
    }

    try {
      if (editingId) {
        await updateGroceryItem(editingId, formData, imageFile);
        setEditingId(null);
      } else {
        await createGroceryItem(formData, imageFile);
      }
      setIsEditing(false);
      setFormData({ name: '', price: 0, image: '', description: '', serves: '', active: true });
      setImageFile(null);
    } catch (error) {
    }
  };

  const handleDeleteClick = (id) => {
    setItemToDelete(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      await deleteGroceryItem(itemToDelete);
      setShowDeleteDialog(false);
      setItemToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteDialog(false);
    setItemToDelete(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditingId(null);
    setPreviewItem(null);
    setFormData({ name: '', price: 0, image: '', description: '', serves: '', active: true });
    setImageFile(null);
  };

  const toggleItemStatus = async (id) => {
    await toggleGroceryActiveStatus(id);
  };

  const handlePreview = (item) => {
    setPreviewItem(item);
  };

  if (previewItem) {
    return (
      <div className="space-y-[1.5rem]">
        <div>
          <Button onClick={() => setPreviewItem(null)} variant="ghost" size="sm" className="-ml-[0.75rem] mb-[0.5rem]">
            <ArrowLeft />
            Close Preview
          </Button>
          <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Grocery Item Preview</h1>
          <p className="mt-[0.375rem] text-[0.9375rem] text-muted">A preview of the card donors see on the Donate Items page.</p>
        </div>

        <Card className="mx-auto max-w-[26rem] overflow-hidden rounded-[0.5rem] shadow-lg">
          <div className="relative overflow-hidden">
            <img
              src={previewItem.image}
              alt={previewItem.name}
              className="h-[20rem] w-full object-cover"
            />
            <div className="absolute right-[1rem] top-[1rem] rounded-full bg-[#16A34A] px-[0.75rem] py-[0.25rem] text-[0.875rem] font-semibold text-[#F5F7FD]">
              ₹{previewItem.price.toLocaleString()}
            </div>
          </div>
          <CardContent className="p-[1.5rem]">
            <h3 className="mb-[0.5rem] text-[1.25rem] font-bold text-[#1F2937]">{previewItem.name}</h3>
            <p className="mb-[1rem] text-[0.875rem] leading-relaxed text-[#4B5563]">{previewItem.description}</p>
            <div className="mb-[1rem] rounded-lg border border-[#BBF7D0] bg-[#ECFDF5] p-[0.75rem]">
              <div className="flex items-center text-[0.875rem] text-[#15803D]">
                <Users className="mr-[0.5rem] h-[1rem] w-[1rem]" />
                <span className="font-medium">{previewItem.serves}</span>
              </div>
            </div>
            <Button
              onClick={() => setPreviewItem(null)}
              className="w-full rounded-lg bg-[#15803D] text-white hover:bg-[#166534]"
            >
              Close Preview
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
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-grocery-title" className="w-full max-w-[26rem] rounded-[24px] bg-white p-[1.75rem] shadow-[0_24px_60px_rgba(0,27,44,0.25)]">
            <h3 id="delete-grocery-title" className="font-urbanist text-[1.375rem] font-bold text-neutral-foreground">
              Delete this grocery item?
            </h3>
            <p className="mt-[0.5rem] text-[0.9375rem] text-muted">
              Donors can no longer find it on the Donate Items page. This cannot be undone.
            </p>
            <div className="mt-[1.5rem] flex justify-end gap-[0.5rem]">
              <Button
                variant="outline"
                onClick={cancelDelete}
                disabled={!!deletingGroceryItemId}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={!!deletingGroceryItemId}
              >
                {deletingGroceryItemId && <LoaderCircle className="animate-spin motion-reduce:animate-none" />}
                {deletingGroceryItemId ? 'Deleting...' : 'Delete Item'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-[1rem] sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-urbanist text-[1.875rem] font-bold leading-tight text-neutral-foreground sm:text-[2.25rem]">Grocery Items</h1>
          <p className="mt-[0.375rem] max-w-[36rem] text-[0.9375rem] text-muted">
            Active items appear on the Donate Items page of the donor site.
          </p>
        </div>
        <Button onClick={() => setIsEditing(true)} variant="secondary" className="self-start sm:self-auto">
          <Plus />
          Add Item
        </Button>
      </header>

      <Card>
        <CardContent className="p-[0.75rem] sm:p-[1.25rem]">
          {isEditing && (
            <div className="mb-[1.5rem] rounded-[20px] bg-cream p-[1.25rem] sm:p-[1.5rem]">
              <h3 className="mb-[1.25rem] font-urbanist text-[1.25rem] font-bold text-neutral-foreground">
                {editingId ? 'Edit Grocery Item' : 'Add New Grocery Item'}
              </h3>
              <div className="grid grid-cols-1 gap-[1rem] md:grid-cols-3">
                <div>
                  <Label htmlFor="itemName">Item Name</Label>
                  <Input
                    id="itemName"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Basmati Rice"
                  />
                </div>
                <div>
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="serves">Serves</Label>
                  <Input
                    id="serves"
                    value={formData.serves}
                    onChange={(e) => setFormData({ ...formData, serves: e.target.value })}
                    placeholder="e.g., 20 people"
                  />
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter item description"
                    rows={3}
                  />
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="grocery-image">Item Image</Label>
                  <div className="mt-[0.25rem]">
                    {formData.image ? (
                      <div className="relative w-fit">
                        <img
                          src={formData.image}
                          alt="Grocery item"
                          className="h-[12rem] w-[18rem] max-w-full rounded-[18px] object-cover"
                        />
                        <Button
                          size="icon"
                          variant="danger"
                          className="absolute right-[0.5rem] top-[0.5rem]"
                          aria-label="Remove item image"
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
                          <p className="font-medium text-neutral-foreground">Click to upload item image</p>
                          <p className="mt-[0.125rem] text-[0.8125rem] text-muted">Upload less than 5MB</p>
                        </div>
                        <input
                          id="grocery-image"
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
              </div>
              <div className="mt-[1.25rem] flex flex-wrap gap-[0.5rem]">
                <Button onClick={handleSave} variant="secondary" disabled={savingGroceryItem}>
                  {savingGroceryItem ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : <Save />}
                  {savingGroceryItem ? 'Saving...' : 'Save Item'}
                </Button>
                <Button
                  onClick={() =>
                    handlePreview({
                      ...formData,
                      _id: editingId || Date.now(),
                      active: true,
                      lastUpdated: new Date().toISOString().split('T')[0],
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

          {loading && <p role="status" className="sr-only">Loading grocery items</p>}
          <Table className="max-md:block">
            <TableHeader className="max-md:hidden">
              <TableRow>
                <TableHead className="w-[30%]">Item</TableHead>
                <TableHead className="text-right">Price (₹)</TableHead>
                <TableHead>Serves</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="max-md:block">
              {loading && [0, 1, 2, 3, 4].map((row) => (
                <TableRow key={`skeleton-${row}`} aria-hidden="true" className="animate-appear hover:bg-transparent max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                  <TableCell className="max-md:col-span-2 max-md:p-0">
                    <div className="flex items-center gap-[0.875rem]">
                      <div className="h-[3rem] w-[3rem] shrink-0 animate-pulse rounded-[12px] bg-cream" />
                      <div className="h-[0.875rem] w-[8rem] max-w-full animate-pulse rounded-full bg-[#EEE9E2]" />
                    </div>
                  </TableCell>
                  <TableCell className="max-md:hidden"><div className="ml-auto h-[0.875rem] w-[3rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:hidden"><div className="h-[0.75rem] w-[5rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:p-0 max-md:pl-[3.875rem]"><div className="h-[2rem] w-[6rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:hidden"><div className="h-[0.75rem] w-[5rem] animate-pulse rounded-full bg-[#EEE9E2]" /></TableCell>
                  <TableCell className="max-md:p-0">
                    <div className="flex justify-end gap-[0.375rem]">
                      {[0, 1, 2].map((action) => (
                        <div key={action} className="h-[2.25rem] w-[2.25rem] animate-pulse rounded-full bg-[#EEE9E2]" />
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && groceryItems.map((item) => (
                <TableRow key={item._id} className="max-md:grid max-md:grid-cols-[1fr_auto] max-md:gap-x-[0.75rem] max-md:gap-y-[0.625rem] max-md:px-[0.25rem] max-md:py-[1rem]">
                  <TableCell className="max-md:col-span-2 max-md:col-start-1 max-md:row-start-1 max-md:p-0">
                    <div className="flex items-center gap-[0.875rem]">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-[3rem] w-[3rem] shrink-0 rounded-[12px] bg-cream object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug">{item.name}</p>
                        <p className="mt-[0.125rem] text-[0.8125rem] text-muted md:hidden">
                          ₹{Number(item.price).toLocaleString('en-IN')}, serves {item.serves}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-urbanist text-[1rem] font-bold tabular-nums max-md:hidden">₹{Number(item.price).toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-muted max-md:hidden">{item.serves}</TableCell>
                  <TableCell className="max-md:col-start-1 max-md:row-start-2 max-md:p-0 max-md:pl-[3.875rem]">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleItemStatus(item._id)}
                      disabled={togglingGroceryItemIds.includes(item._id)}
                      aria-busy={togglingGroceryItemIds.includes(item._id)}
                      className={`h-[2rem] border-0 px-[0.75rem] disabled:opacity-70 ${
                        item.active
                          ? 'bg-[#E7F5EC] text-[#1F6B43] hover:bg-[#D3EDDD]'
                          : 'bg-[#EFEDEA] text-[#5f5f5f] hover:bg-[#E4E1DC]'
                      }`}
                    >
                      {togglingGroceryItemIds.includes(item._id)
                        ? <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                        : item.active ? <ToggleRight /> : <ToggleLeft />}
                      {item.active ? 'Active' : 'Inactive'}
                      {togglingGroceryItemIds.includes(item._id) && <span className="sr-only">, updating</span>}
                    </Button>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-[0.8125rem] text-muted max-md:hidden">
                    {new Date(item.lastUpdated).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="max-md:col-start-2 max-md:row-start-2 max-md:self-center max-md:p-0">
                    <div className="flex justify-end gap-[0.375rem]">
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handlePreview(item)}
                        aria-label={`Preview ${item.name}`}
                      >
                        <Eye />
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        onClick={() => handleEdit(item)}
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        size="icon"
                        variant="danger"
                        onClick={() => handleDeleteClick(item._id)}
                        aria-label={`Delete ${item.name}`}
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

export default GroceryManagement;