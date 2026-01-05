# Reusable UI Components

This directory contains reusable UI components that provide consistent styling, validation, and accessibility across the application.

## Components

### Input

A flexible input component that supports text inputs, textareas, and select dropdowns.

```tsx
import { Input } from '@/components/ui';

// Text input
<Input
  name="full_name"
  value={form.full_name}
  onChange={handleChange}
  label="Full Name"
  placeholder="Enter your full name"
  required
  error={fieldErrors.full_name}
/>

// Email input
<Input
  name="email"
  type="email"
  value={form.email}
  onChange={handleChange}
  label="Email Address"
  placeholder="Enter your email"
  required
  error={fieldErrors.email}
/>

// Textarea
<Input
  name="description"
  value={form.description}
  onChange={handleChange}
  label="Description"
  placeholder="Enter description"
  isTextarea
  rows={4}
  error={fieldErrors.description}
/>

// Select dropdown
<Input
  name="license_type"
  value={form.license_type}
  onChange={handleChange}
  label="License Type"
  isSelect
  options={[
    { label: "LPC", value: "LPC" },
    { label: "LMFT", value: "LMFT" },
    { label: "LCSW", value: "LCSW" }
  ]}
  required
  error={fieldErrors.license_type}
/>
```

### MultiSelect

A multi-select dropdown component with pill-style selected items and remove functionality.

```tsx
import { MultiSelect } from "@/components/ui";

<MultiSelect
  label="Preferred Reflection Style"
  required
  options={reflectionStyles.map((style) => ({
    label: style.split("-")[0],
    value: style,
  }))}
  value={form.reflection_style}
  onChange={(selected) =>
    setForm((prev) => ({
      ...prev,
      reflection_style: selected,
    }))
  }
  placeholder="Select styles..."
  error={fieldErrors.reflection_style}
/>;
```

### Checkbox

A checkbox component that supports regular checkboxes, radio buttons, and toggle switches.

```tsx
import { Checkbox } from '@/components/ui';

// Regular checkbox
<Checkbox
  name="terms"
  checked={form.terms}
  onChange={handleChange}
  label="I agree to the terms and conditions"
  required
  error={fieldErrors.terms}
/>

// Toggle switch
<Checkbox
  name="is_licensed"
  checked={form.is_licensed === "yes"}
  onChange={(e) => setForm(prev => ({
    ...prev,
    is_licensed: e.target.checked ? "yes" : "no"
  }))}
  label="Are you a licensed mental health professional?"
  description="This includes licensed therapists, counselors, social workers and psychologists."
  variant="toggle"
/>

// Radio button
<Checkbox
  name="orientation"
  value="CBT"
  checked={form.orientation.includes("CBT")}
  onChange={handleChange}
  label="Cognitive Behavioral Therapy"
  variant="radio"
/>
```

### CheckboxGroup

A multi-select checkbox group component for large lists of options with scrollable container.

```tsx
import { CheckboxGroup } from "@/components/ui";

// Default border color
<CheckboxGroup
  name="license_states"
  value={form.license_states}
  onChange={handleChange}
  label="State(s) where you are licensed"
  subtitle="Select all states where you hold an active license"
  required
  options={usStates.map((state) => ({ label: state, value: state }))}
  columns={2}
  maxHeight="min-h-[411px]"
  error={fieldErrors.license_states}
/>;

// Custom border color
<CheckboxGroup
  name="focus_areas"
  value={form.focus_areas}
  onChange={handleChange}
  label="Practice Focus Areas"
  subtitle="Select the areas you specialize in or commonly work with"
  required
  columns={3}
  borderColor="border-blue-300"
  options={focusAreaOptions.map((area) => ({ label: area, value: area }))}
/>;
```

### CheckboxSection

A grouped checkbox section component for organized checkbox groups with titles and descriptions.

```tsx
import { CheckboxSection } from "@/components/ui";

<CheckboxSection
  name="orientation"
  value={form.orientation}
  onChange={handleChange}
  title="Cognitive & Behavioral"
  description="Evidence-based approaches focusing on thoughts and behaviors"
  options={orientationOptions.slice(0, 4).map((orientation) => ({
    label: orientation,
    value: orientation,
  }))}
  columns={2}
  error={fieldErrors.orientation}
/>;
```

### Button

A button component with consistent styling and states.

```tsx
import { Button } from "@/components/ui";

<Button type="submit" disabled={loading} className="w-full">
  {loading ? "Submitting..." : "Submit Application"}
</Button>;
```

### PasswordInput

A password input component with strength indicator, visibility toggle, and comprehensive validation.

```tsx
import { PasswordInput } from "@/components/ui";

// Basic password input with strength indicator
<PasswordInput
  name="password"
  value={form.password}
  onChange={handleChange}
  label="Password"
  placeholder="Enter your password"
  required
  showStrengthIndicator={true}
  error={fieldErrors.password}
/>

// Password input without strength indicator
<PasswordInput
  name="confirmPassword"
  value={form.confirmPassword}
  onChange={handleChange}
  label="Confirm Password"
  placeholder="Confirm your password"
  required
  showStrengthIndicator={false}
  error={fieldErrors.confirmPassword}
/>
```

**Features:**
- **Password Strength Indicator**: Real-time strength calculation with visual bar
- **Visibility Toggle**: Eye icon to show/hide password
- **Lock Icon**: Security icon on the left side
- **Strength Levels**: Weak, Fair, Good, Strong with color coding
- **Validation**: Built-in error display
- **Accessibility**: Proper ARIA labels and keyboard navigation

**Strength Criteria:**
- Length (8+ characters, bonus for 12+)
- Lowercase letters
- Uppercase letters  
- Numbers
- Special characters

## Features

### Consistent Styling

- All components use the same design system
- Consistent colors, spacing, and typography
- Responsive design patterns

### Validation Support

- Built-in error display
- Required field indicators
- Validation state styling

### Accessibility

- Proper ARIA labels and roles
- Keyboard navigation support
- Screen reader friendly

### TypeScript Support

- Full TypeScript definitions
- Type-safe props and events
- IntelliSense support

## Best Practices

1. **Always provide labels** for form inputs
2. **Use the error prop** for validation messages
3. **Set required prop** for mandatory fields
4. **Provide meaningful placeholders** for better UX
5. **Use consistent naming** for form fields

## Customization

Components can be customized using:

- `className` prop for container styling
- `inputClassName` prop for input-specific styling
- CSS custom properties for theme colors
- Tailwind classes for additional styling

## Migration Guide

When migrating from custom inputs to these components:

1. Replace `<input>` with `<Input>`
2. Replace custom select with `<Input isSelect>`
3. Replace custom checkboxes with `<Checkbox>`
4. Replace custom multi-select with `<MultiSelect>`
5. Replace checkbox groups with `<CheckboxGroup>`
6. Replace grouped checkboxes with `<CheckboxSection>`
7. Remove duplicate error displays (handled by components)
8. Update imports to use `@/components/ui`
