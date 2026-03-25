import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateDocument } from "@/hooks/use-documents";
import { useUserStore } from "@/stores/use-user-store";
import type { MockDocument } from "@/lib/mock-store";
import { LayoutShell } from "@/components/layout-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { UploadCloud, FileText, CheckCircle2 } from "lucide-react";

// Frontend validation schema
const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  type: z.enum(["SOP", "Policy", "Work Instruction", "Form"]),
  changeReason: z.string().min(10, "Please provide a detailed reason"),
  keywords: z.string().optional(), // Comma separated string for input
  file: z.instanceof(FileList).refine(files => files.length === 1, "PDF file is required"),
});

export default function UploadDocument() {
  const [, setLocation] = useLocation();
  const { user } = useUserStore();
  const createDocument = useCreateDocument();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      changeReason: "",
      keywords: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsUploading(true);
    
    // Simulate chunked upload
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise(r => setTimeout(r, 200));
    }

    try {
      await createDocument.mutateAsync({
        title: values.title,
        type: values.type,
        status: "draft" as MockDocument["status"],
        version: "0.1",
        ownerId: user.id,
        ownerName: user.name,
        changeReason: values.changeReason,
        keywords: values.keywords?.split(",").map(k => k.trim()) || [],
        fileUrl: "/mock-file.pdf",
      });
      setLocation("/documents");
    } catch (error) {
      console.error(error);
      setIsUploading(false);
    }
  };

  return (
    <LayoutShell>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-display font-bold text-foreground">Upload New Document</h1>
          <p className="text-muted-foreground mt-2">Create a new controlled document draft.</p>
        </div>

        <Card className="border-border shadow-md">
          <CardHeader>
            <CardTitle>Document Details</CardTitle>
            <CardDescription>All fields are required for compliance tracking.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Document Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., SOP-101: Quality Assurance Procedures" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Document Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="SOP">SOP</SelectItem>
                            <SelectItem value="Policy">Policy</SelectItem>
                            <SelectItem value="Work Instruction">Work Instruction</SelectItem>
                            <SelectItem value="Form">Form</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="keywords"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Keywords (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="quality, safety, hr..." {...field} />
                        </FormControl>
                        <FormDescription>Comma-separated tags</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="changeReason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reason for Creation/Change</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe why this document is being created..." 
                          className="min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="file"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Source File (PDF Only)</FormLabel>
                      <FormControl>
                        <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer relative">
                          <Input 
                            type="file" 
                            accept=".pdf"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            onChange={(e) => onChange(e.target.files)}
                            {...rest}
                          />
                          <div className="flex flex-col items-center gap-2">
                            {value && value.length > 0 ? (
                              <>
                                <FileText className="w-10 h-10 text-primary" />
                                <span className="font-medium text-foreground">{value[0].name}</span>
                                <span className="text-xs text-muted-foreground">{(value[0].size / 1024 / 1024).toFixed(2)} MB</span>
                              </>
                            ) : (
                              <>
                                <UploadCloud className="w-10 h-10 text-muted-foreground" />
                                <span className="font-medium text-muted-foreground">Click to upload or drag & drop</span>
                                <span className="text-xs text-muted-foreground">PDF files only, max 10MB</span>
                              </>
                            )}
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {isUploading && (
                  <div className="space-y-2 animate-in fade-in duration-300">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Uploading...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}

                <div className="flex justify-end pt-4">
                  <Button type="submit" size="lg" disabled={isUploading}>
                    {isUploading ? "Processing..." : "Create Draft"}
                  </Button>
                </div>

              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </LayoutShell>
  );
}
