import { gql } from 'urql';

export const LOGIN_MUTATION = gql`
  mutation TokenAuth($username: String!, $password: String!) {
    tokenAuth(username: $username, password: $password) {
      token
    }
  }
`;

export const SUBMIT_GRIEVANCE_MUTATION = `
  mutation SubmitGrievance($input: GrievanceInput!, $files: [Upload]) {
    submitGrievance(input: $input, files: $files) {
      grievance {
        id
        complaintId
      }
    }
  }
`;


export const GET_PENDING_GRIEVANCES = gql`
  query FetchDashboardData {
    pendingGrievances {
      results {
        id
        complaintId
        subject
        status
        submittedAt
        department {
          name
        }
      }
      totalCount
      page
    }
  }
`;