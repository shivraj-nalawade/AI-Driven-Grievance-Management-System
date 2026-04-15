import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, gql } from "urql";

// ✅ Correct imports (FIXED)
import { Input, Button } from "../common";
import { Checkbox } from "./Checkbox";
import { TextArea } from "./TextArea";

const CREATE_DEPARTMENT_MUTATION = gql`
  mutation CreateDepartment(
    $name: String!
    $description: String
    $defaultResolutionDays: Int
    $isActive: Boolean
  ) {
    createDepartment(
      input: {
        name: $name
        description: $description
        defaultResolutionDays: $defaultResolutionDays
        isActive: $isActive
      }
    ) {
      department {
        id
        name
        description
        defaultResolutionDays
        isActive
      }
      errors {
        field
        message
      }
    }
  }
`;

const UPDATE_DEPARTMENT_MUTATION = gql`
  mutation UpdateDepartment(
    $id: ID!
    $name: String!
    $description: String
    $defaultResolutionDays: Int
    $isActive: Boolean
  ) {
    updateDepartment(
      id: $id
      input: {
        name: $name
        description: $description
        defaultResolutionDays: $defaultResolutionDays
        isActive: $isActive
      }
    ) {
      department {
        id
        name
        description
        defaultResolutionDays
        isActive
      }
      errors {
        field
        message
      }
    }
  }
`;

interface DepartmentFormData {
  name: string;
  description: string;
  defaultResolutionDays: number;
  isActive: boolean;
}

interface DepartmentFormProps {
  initialData?: DepartmentFormData & { id: string };
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
}

const schema = yup.object().shape({
  name: yup.string().required("Department name is required"),
  description: yup.string(),
  defaultResolutionDays: yup
    .number()
    .required("Required")
    .positive("Must be positive")
    .integer("Must be whole number"),
  isActive: yup.boolean().required(),
});

const DepartmentForm: React.FC<DepartmentFormProps> = ({
  initialData,
  onSuccess,
  onError,
  onCancel,
}) => {
  const isEditMode = !!initialData?.id;

  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      defaultResolutionDays: initialData?.defaultResolutionDays || 30,
      isActive: initialData?.isActive ?? true,
    },
  } as any);

  const [, createDepartment] = useMutation(CREATE_DEPARTMENT_MUTATION);
  const [, updateDepartment] = useMutation(UPDATE_DEPARTMENT_MUTATION);

  const isActiveValue = watch("isActive");

  const onSubmit = async (data: any) => {
    setError(null);
    setSuccess(null);

    try {
      let result;

      if (isEditMode && initialData?.id) {
        result = await updateDepartment({
          id: initialData.id,
          name: data.name,
          description: data.description || null,
          defaultResolutionDays: data.defaultResolutionDays,
          isActive: data.isActive,
        });

        if (result.error) throw new Error(result.error.message);

        setSuccess("Department updated successfully");
        onSuccess?.(result.data?.updateDepartment?.department);
      } else {
        result = await createDepartment({
          name: data.name,
          description: data.description || null,
          defaultResolutionDays: data.defaultResolutionDays,
          isActive: data.isActive,
        });

        if (result.error) throw new Error(result.error.message);

        setSuccess("Department created successfully");
        reset();
        onSuccess?.(result.data?.createDepartment?.department);
      }
    } catch (err: any) {
      const msg = err.message || "Something went wrong";
      setError(msg);
      onError?.(msg);
    }
  };

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 4000);
      return () => clearTimeout(t);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 4000);
      return () => clearTimeout(t);
    }
  }, [error]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">
        {isEditMode ? "Edit Department" : "Create Department"}
      </h2>

      {success && <p className="text-green-600">{success}</p>}
      {error && <p className="text-red-600">{error}</p>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          {...register("name")}
          label="Department Name"
          error={errors.name?.message as string | undefined}
        />

        <TextArea
          {...register("description")}
          label="Description"
          error={errors.description?.message as string | undefined}
        />

        <Input
          type="number"
          {...register("defaultResolutionDays", { valueAsNumber: true })}
          label="Default Resolution Days"
          error={errors.defaultResolutionDays?.message as string | undefined}
        />

        <Checkbox
          label="Active"
          checked={isActiveValue}
          onChange={(e) => setValue("isActive", e.target.checked)}
        />

        <div className="flex gap-2">
          <Button type="submit" isLoading={isSubmitting}>
            {isEditMode ? "Update" : "Create"}
          </Button>

          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default DepartmentForm;