import { gql } from 'urql';

// Query to fetch Departments (using the fields we just migrated in Django!)
export const GET_DEPARTMENTS = gql`
  query GetDepartments {
    departments {
      id
      name
      slug
      color
      icon
      contactEmail
      displayOrder
      head
    }
  }
`;

// Query for Admin Dashboard Statistics
export const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats {
    adminDashboardStats {
      totalGrievances
      pendingGrievances
      resolvedGrievances
      inProgressGrievances
      avgResolutionDays
      departmentBreakdown {
        name
        totalCount
        resolutionRate
      }
    }
  }
`;

// // Query for fetching Grievances (Complaints)
// export const GET_GRIEVANCES = gql`
//   query GetGrievances {
//     grievances {
//       id
//       title
//       description
//       status
//       createdAt
//       department {
//         name
//       }
//     }
//   }
// `;

// 1. UPDATED: Query for fetching List of Grievances (Added complaintId)
export const GET_GRIEVANCES = gql`
  query GetGrievances {
    grievances {
      id
      complaintId  # Added this so you can link to details
      subject      # Changed 'title' to 'subject' to match your Django model
      description
      status
      submittedAt  # Changed 'createdAt' to 'submittedAt' to match your Django model
      department {
        name
      }
    }
  }
`;

// 2. NEW: Detailed Query for the Officer Console / Detail Page
// This is the one that fixes your broken images!
export const GET_GRIEVANCE_DETAIL = gql`
  query GetGrievanceDetail($id: String!) {
    grievance(complaintId: $id) {
      id
      complaintId
      citizenName
      citizenMobile
      subject
      description
      status
      submittedAt
      # ✅ FETCHING ATTACHMENTS WITH THE FULL URL
      attachments {
        id
        file      # The filename (e.g., roads.jpg)
        url       # The full http://127.0.0.1:8000/media/... URL
        fileType
      }
      statusHistory {
        id
        status
        remarks
        updatedAt
      }
    }
  }
`;

// Query for fetching Users/Officers
export const GET_USERS = `
  query GetUsers {
    users {
      id
      username
      email
      isActive
      isStaff
      role
      department {
        id
        name
      }
      dateJoined # ✅ Use this instead of createdAt
    }
  }
`;

// NEW: Combined query for the Landing/Home Page
export const GET_HOME_PAGE_DATA = gql`
  query GetHomePageData {
    # Fetch the stats (Active, Resolved, Satisfaction)
    adminDashboardStats {
      pendingGrievances
      resolvedGrievances
      inProgressGrievances
    }
    # Fetch the actual departments for the cards
    departments {
      id
      name
      slug
      icon    # Ensure this matches your Django 'icon' field name
      color   # To style the background of the icon circle
    }
  }
`;

export const CREATE_DEPARTMENT = `
  mutation AddSimpleDepartment($name: String!, $desc: String!) {
    addSimpleDepartment(input: { name: $name, shortDescription: $desc }) {
      department {
        id
        name
      }
    }
  }
`;


export const CREATE_USER = `
  mutation CreateUser($username: String!, $email: String!, $password: String!, $role: String!, $deptId: ID) {
    createUser(username: $username, email: $email, password: $password, role: $role, departmentId: $deptId) {
      user {
        id
        username
      }
    }
  }
`;

// NEW: Mutation to log the user in and get a JWT token
// export const LOGIN_MUTATION = gql`
//   mutation TokenAuth($username: String!, $password: String!) {
//     tokenAuth(username: $username, password: $password) {
//       token
//       payload
//     }
//   }
// `;

// NEW: Mutation to log the user in and get a JWT token + Role + Dept ID
export const LOGIN_MUTATION = gql`
  mutation TokenAuth($username: String!, $password: String!) {
    tokenAuth(username: $username, password: $password) {
      token
      payload
      # 🌟 NEW: Explicitly request the User's Role and Department!
      user {
        id
        username
        role
        department {
          id
        }
      }
    }
  }
`;

// NEW: Mutation to submit a new grievance
export const SUBMIT_GRIEVANCE_MUTATION = gql`
  mutation SubmitGrievance($input: GrievanceInput!, $files: [Upload]) {
    submitGrievance(input: $input, files: $files) {
      grievance {
        id
        complaintId
      }
    }
  }
`;

// NEW: Mutation to submit feedback
// export const SUBMIT_FEEDBACK_MUTATION = gql`
//   mutation SubmitFeedback($complaintId: String!, $mobile: String!, $rating: Int!, $comments: String) {
//     submitFeedback(input: {
//       complaintId: $complaintId,
//       mobile: $mobile,
//       rating: $rating,
//       comments: $comments
//     }) {
//       feedback {
//         id
//         rating
//         comments
//       }
//     }
//   }
// `;
export const SUBMIT_FEEDBACK_MUTATION = gql`
  mutation SubmitFeedback(
    $complaintId: String!
    $mobile: String!
    $rating: Int!
    $comments: String
  ) {
    submitFeedback(
      complaintId: $complaintId
      mobile: $mobile
      rating: $rating
      comments: $comments
    ) {
      # 🔐 FIXED: Requesting __typename resolves the field selection error safely
      __typename 
    }
  }
`;