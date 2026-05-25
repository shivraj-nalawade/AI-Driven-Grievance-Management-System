import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useMutation, useQuery } from "urql";
import { gql } from "urql";
import { Input, Button } from "../common";
import { Checkbox, Select, TextArea } from ".";
import { GET_DEPARTMENTS } from "../../lib/queriesNew";

const CREATE_USER_MUTATION = gql`
  mutation CreateUser(
    $name: String!
    $email: String!
    $mobile: String!
    $departmentId: ID!
    $role: String!
    $isActive: Boolean
  ) {
    createUser(
      input: {
        name: $name
        email: $email
        mobile: $mobile
        departmentId: $departmentId
        role: $role
        isActive: $isActive
      }
    ) {
      user {
        id
        name
        email
        mobile
        role
        isActive
      }
      errors {
        field
        message
      }
    }
  }
`;

const UPDATE_USER_MUTATION = gql`
  mutation UpdateUser(
    $id: ID!
    $name: String!
    $email: String!
    $mobile: String!
    $departmentId: ID!
    $role: String!
    $isActive: Boolean
  ) {
    updateUser(
      id: $id
      input: {
        name: $name
        email: $email
        mobile: $mobile
        departmentId: $departmentId
        role: $role
        isActive: $isActive
      }
    ) {
      user {
        id
        name
        email
        mobile
        role
        isActive
      }
      errors {
        field
        message
      }
    }
  }
`;

interface UserFormData {
  name: string;
  email: string;
  mobile: string;
  departmentId: string;
  role: string;
  isActive: boolean;
}

interface UserFormProps {
  initialData?: UserFormData & { id: string };
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
}

// ============================================
// ROLE OPTIONS
// ============================================

const ROLE_OPTIONS = [
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "DEPT_HEAD", label: "Department Head" },
  { value: "OFFICER", label: "Officer" },
  { value: "VIEWER", label: "Viewer" },
];

const schema = yup.object().shape({
  name: yup.string().required("Name is required"),
  email: yup.string().email("Email must be valid").required("Email is required"),
  mobile: yup
    .string()
    .required("Mobile is required")
    .matches(/^\d{10}$/, "Mobile must be exactly 10 digits"),
  departmentId: yup.string().required("Department is required"),
  role: yup.string().required("Role is required"),
  isActive: yup.boolean().required(),
});

const UserForm: React.FC<UserFormProps> = ({
  initialData,
  onSuccess,
  onError,
  onCancel,
}) => {
  const isEditMode = !!initialData?.id;

  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch departments
  const [{ data: deptData }] = useQuery({ query: GET_DEPARTMENTS });
  const departments = deptData?.departments || [];

  const departmentOptions = departments.map((dept: any) => ({
    value: dept.id,
    label: dept.name,
  }));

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
      email: initialData?.email || "",
      mobile: initialData?.mobile || "",
      departmentId: initialData?.departmentId || "",
      role: initialData?.role || "",
      isActive: initialData?.isActive ?? true,
    },
  } as any);

  const [, createUser] = useMutation(CREATE_USER_MUTATION);
  const [, updateUser] = useMutation(UPDATE_USER_MUTATION);

  const isActiveValue = watch("isActive");

  const onSubmit = async (data: any) => {
    setError(null);
    setSuccess(null);

    try {
      let result;

      if (isEditMode && initialData?.id) {
        result = await updateUser({
          id: initialData.id,
          name: data.name,
          email: data.email,
          mobile: data.mobile,
          departmentId: data.departmentId,
          role: data.role,
          isActive: data.isActive,
        });

        if (result.error) throw new Error(result.error.message);

        setSuccess("User updated successfully");
        onSuccess?.(result.data?.updateUser?.user);
      } else {
        result = await createUser({
          name: data.name,
          email: data.email,
          mobile: data.mobile,
          departmentId: data.departmentId,
          role: data.role,
          isActive: data.isActive,
        });

        if (result.error) throw new Error(result.error.message);

        setSuccess("User created successfully");
        reset();
        onSuccess?.(result.data?.createUser?.user);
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
        {isEditMode ? "Edit User" : "Create New User"}
      </h2>

      {success && (
        <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-start gap-3">
          <div className="text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5">
            ✓
          </div>
          <div>
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
              {success}
            </p>
          </div>
          <button
            onClick={() => setSuccess(null)}
            className="flex-shrink-0 text-emerald-600 dark:text-emerald-400 hover:opacity-75 transition-opacity"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
          <div className="text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5">
            ✕
          </div>
          <div>
            <p className="text-sm font-medium text-red-900 dark:text-red-100">
              {error}
            </p>
          </div>
          <button
            onClick={() => setError(null)}
            className="flex-shrink-0 text-red-600 dark:text-red-400 hover:opacity-75 transition-opacity"
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          {...register("name")}
          label="Name"
          placeholder="e.g., John Doe"
          error={errors.name?.message as string | undefined}
          required
        />

        <Input
          {...register("email")}
          label="Email"
          type="email"
          placeholder="john@example.com"
          error={errors.email?.message as string | undefined}
          required
        />

        <Input
          {...register("mobile")}
          label="Mobile"
          placeholder="1234567890"
          error={errors.mobile?.message as string | undefined}
          helperText="Exactly 10 digits"
          required
        />

        <Select
          {...register("departmentId")}
          label="Department"
          options={departmentOptions}
          placeholder="Select department"
          error={errors.departmentId?.message as string | undefined}
          required
        />

        <Select
          {...register("role")}
          label="Role"
          options={ROLE_OPTIONS}
          placeholder="Select role"
          error={errors.role?.message as string | undefined}
          required
        />

        <Checkbox
          label="User is Active"
          checked={isActiveValue}
          onChange={(e) => setValue("isActive", e.target.checked)}
        />

        <div className="flex gap-2 pt-4">
          <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
            {isEditMode ? "Update User" : "Create User"}
          </Button>

          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default UserForm;
