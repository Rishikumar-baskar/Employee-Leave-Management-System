import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/employees';

// Get all employees
export const getAllEmployees = createAsyncThunk('employees/getAll', async (params, { rejectWithValue }) => {
  try {
    const response = await axios.get(API_URL, { params });
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch employees');
  }
});

// Create employee
export const createEmployee = createAsyncThunk('employees/create', async (employeeData, { rejectWithValue }) => {
  try {
    const response = await axios.post(API_URL, employeeData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create employee');
  }
});

// Update employee
export const updateEmployee = createAsyncThunk('employees/update', async ({ id, employeeData }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, employeeData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update employee');
  }
});

// Delete employee
export const deleteEmployee = createAsyncThunk('employees/delete', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${API_URL}/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete employee');
  }
});

// Get employee leave balance
export const getEmployeeLeaveBalance = createAsyncThunk('employees/getLeaveBalance', async ({ id, year }, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/${id}/leave-balance`, { params: { year } });
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch leave balance');
  }
});

// Update leave balance
export const updateLeaveBalance = createAsyncThunk('employees/updateLeaveBalance', async ({ id, balanceData }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/${id}/leave-balance`, balanceData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update leave balance');
  }
});

// Assign manager
export const assignManager = createAsyncThunk('employees/assignManager', async ({ id, managerId }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/${id}/assign-manager`, { managerId });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to assign manager');
  }
});

const initialState = {
  employees: [],
  pagination: {},
  isLoading: false,
  error: null,
};

const employeeSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllEmployees.fulfilled, (state, action) => {
        state.employees = action.payload.employees;
        state.pagination = action.payload.pagination;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.employees.unshift(action.payload.data.employee);
      })
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const updatedEmployee = action.payload.data.employee;
        const index = state.employees.findIndex((e) => e._id === updatedEmployee._id);
        if (index !== -1) {
          state.employees[index] = updatedEmployee;
        }
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.employees = state.employees.filter((e) => e._id !== action.payload);
      });
  },
});

export const { clearError } = employeeSlice.actions;
export default employeeSlice.reducer;
