# Design System Documentation

## Overview
This is a comprehensive design system for the Grievance Flow application built with React, TypeScript, and Tailwind CSS.

## Directory Structure

```
app/
├── components/
│   ├── common/          # Reusable common components
│   ├── form/            # Form-specific components
│   ├── layout/          # Layout components
│   └── index.ts         # Main export
├── theme/               # Design system tokens
├── utils/               # Utilities and helpers
│   ├── validators.ts    # Validation functions
│   ├── formValidator.ts # Form validation logic
│   ├── helpers.ts       # Helper utilities
│   ├── responsive.ts    # Responsive utilities
│   └── types.ts         # Type definitions
```

## Common Components

### Button
```tsx
import { Button } from "@/components";

<Button variant="primary" size="md" onClick={() => {}}>
  Click Me
</Button>
```

**Props:**
- `variant`: "primary" | "secondary" | "danger" | "ghost" | "outline"
- `size`: "sm" | "md" | "lg"
- `isLoading`: boolean
- `fullWidth`: boolean
- `disabled`: boolean

### Input
```tsx
import { Input } from "@/components";

<Input 
  label="Email" 
  type="email" 
  error={error} 
  helperText="Enter your email"
/>
```

**Props:**
- `label`: string
- `error`: string
- `helperText`: string
- `icon`: ReactNode
- `fullWidth`: boolean

### Modal
```tsx
import { Modal, Button } from "@/components";

<Modal 
  isOpen={isOpen} 
  onClose={() => setIsOpen(false)}
  title="Confirm Action"
  footer={<Button onClick={handleConfirm}>Confirm</Button>}
>
  Are you sure?
</Modal>
```

### Alert
```tsx
import { Alert } from "@/components";

<Alert 
  type="success" 
  title="Success" 
  message="Operation completed"
  onClose={() => {}}
/>
```

### Card
```tsx
import { Card } from "@/components";

<Card hoverable onClick={() => {}}>
  Card content
</Card>
```

## Form Components

### TextArea
```tsx
import { TextArea } from "@/components";

<TextArea 
  label="Description" 
  rows={5}
  error={errors.description}
/>
```

### FileUpload
```tsx
import { FileUpload } from "@/components";

<FileUpload 
  label="Upload File"
  acceptedFormats={[".pdf", ".doc", ".docx"]}
  maxSize={5}
  preview={true}
/>
```

### Select
```tsx
import { Select } from "@/components";

<Select 
  label="Department"
  options={[
    { value: "1", label: "HR" },
    { value: "2", label: "Finance" }
  ]}
/>
```

### Checkbox
```tsx
import { Checkbox } from "@/components";

<Checkbox label="I agree to terms" />
```

## Layout Components

### Container
```tsx
import { Container } from "@/components";

<Container size="lg">
  Content
</Container>
```

### Grid
```tsx
import { Grid } from "@/components";

<Grid cols={3} gap="md">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</Grid>
```

### Flex
```tsx
import { Flex } from "@/components";

<Flex justify="between" items="center" gap="md">
  <div>Item 1</div>
  <div>Item 2</div>
</Flex>
```

### Stack
```tsx
import { Stack } from "@/components";

<Stack spacing="md" divider>
  <div>Item 1</div>
  <div>Item 2</div>
</Stack>
```

### Navbar
```tsx
import { Navbar, NavbarMenu } from "@/components";

<Navbar sticky>
  <NavbarMenu>
    Navigation items
  </NavbarMenu>
</Navbar>
```

## Utilities

### Validators
```tsx
import { 
  validateEmail, 
  validatePhone, 
  validatePassword,
  validateRequired 
} from "@/utils";

const isValid = validateEmail("test@example.com");
```

### Form Validation
```tsx
import { validateForm } from "@/utils";

const schema = {
  email: [
    { validate: (v) => v.length > 0, message: "Required" },
    { validate: (v) => validateEmail(v), message: "Invalid email" }
  ]
};

const result = validateForm(formData, schema);
```

### Helpers
```tsx
import { 
  debounce, 
  formatBytes, 
  copyToClipboard,
  formatDate,
  cn
} from "@/utils";

// Debounce function
const debouncedSearch = debounce(search, 300);

// Format bytes
formatBytes(1024); // "1 KB"

// Copy to clipboard
copyToClipboard("text");

// Format date
formatDate(new Date()); // "01/29/2025"

// Class name utility
cn("px-4", error && "text-red-500");
```

### Responsive Utilities
```tsx
import { 
  useMediaQuery, 
  useIsMobile, 
  useIsDesktop,
  useBreakpoint 
} from "@/utils";

const isMobile = useIsMobile();
const isDesktop = useIsDesktop();
const breakpoint = useBreakpoint();
```

## Theme

### Colors
```tsx
import { colors } from "@/theme";

// Primary color: #3b82f6
// Secondary: #10b981
// Danger: #ef4444
```

### Typography
```tsx
import { typography } from "@/theme";

<h1 className={typography.h1}>Title</h1>
<p className={typography.body}>Body text</p>
```

## Usage Examples

### Complete Form Example
```tsx
import { useState } from "react";
import { 
  Input, 
  TextArea, 
  Select, 
  Button,
  Alert 
} from "@/components";
import { validateForm } from "@/utils";

export function GrievanceForm() {
  const [formData, setFormData] = useState({
    department: "",
    description: "",
    email: ""
  });
  const [errors, setErrors] = useState({});

  const schema = {
    department: [
      { validate: (v) => v.length > 0, message: "Department is required" }
    ],
    description: [
      { validate: (v) => v.length > 10, message: "Minimum 10 characters" }
    ]
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateForm(formData, schema);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    // Submit form
  };

  return (
    <form onSubmit={handleSubmit}>
      <Select
        label="Department"
        options={[{ value: "1", label: "HR" }]}
        error={errors.department}
        onChange={(e) => setFormData({...formData, department: e.target.value})}
      />
      <TextArea
        label="Description"
        error={errors.description}
        onChange={(e) => setFormData({...formData, description: e.target.value})}
      />
      <Button fullWidth>Submit</Button>
    </form>
  );
}
```

## Best Practices

1. **Always use TypeScript** - All components are fully typed
2. **Import from barrel exports** - Use `import { Button } from "@/components"`
3. **Use responsive utilities** - Check `useIsMobile()` instead of hardcoding values
4. **Validate forms** - Use provided validators and form validation utilities
5. **Follow theme tokens** - Use colors and spacing from theme instead of hardcoding
6. **Dark mode ready** - All components support dark mode with `dark:` classes

## Responsive Breakpoints

- `xs`: 0px
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px
