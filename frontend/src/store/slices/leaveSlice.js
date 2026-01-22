import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/leaves';

// Apply leave
export const applyLeave = createAsyncThunk('leaves/apply', async (leaveData, { rejectWithValue }) => {
  try {
    const response = await axios.post(`${API_URL}/apply`, leaveData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to apply leave');
  }
});

// Get my leaves
export const getMyLeaves = createAsyncThunk('leaves/getMyLeaves', async (params, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/my-leaves`, { params });
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaves');
  }
});

// Get team leaves (Manager)
export const getTeamLeaves = createAsyncThunk('leaves/getTeamLeaves', async (params, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/team`, { params });
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch team leaves');
  }
});

// Approve leave
export const approveLeave = createAsyncThunk('leaves/approve', async ({ id, managerComment }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/${id}/approve`, { managerComment });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to approve leave');
  }
});

// Reject leave
export const rejectLeave = createAsyncThunk('leaves/reject', async ({ id, rejectionReason, managerComment }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/${id}/reject`, { rejectionReason, managerComment });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to reject leave');
  }
});

// Get leave calendar
export const getLeaveCalendar = createAsyncThunk('leaves/getCalendar', async (params, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/calendar`, { params });
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch calendar');
  }
});

// Update leave
export const updateLeave = createAsyncThunk('leaves/update', async ({ id, leaveData }, { rejectWithValue }) => {
  try {
    const response = await axios.put(`${API_URL}/my-leaves/${id}`, leaveData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update leave');
  }
});

// Delete leave
export const deleteLeave = createAsyncThunk('leaves/delete', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`${API_URL}/my-leaves/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete leave');
  }
});

const initialState = {
  leaves: [],
  teamLeaves: [],
  calendar: [],
  pagination: {},
  isLoading: false,
  error: null,
};

const leaveSlice = createSlice({
  name: 'leaves',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyLeave.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(applyLeave.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(applyLeave.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(getMyLeaves.fulfilled, (state, action) => {
        state.leaves = action.payload.leaves;
        state.pagination = action.payload.pagination;
      })
      .addCase(getTeamLeaves.fulfilled, (state, action) => {
        state.teamLeaves = action.payload.leaves;
        state.pagination = action.payload.pagination;
      })
      .addCase(getLeaveCalendar.fulfilled, (state, action) => {
        state.calendar = action.payload.leaves;
      })
      .addCase(approveLeave.fulfilled, (state, action) => {
        const updatedLeave = action.payload.data.leave;
        const index = state.teamLeaves.findIndex((l) => l._id === updatedLeave._id);
        if (index !== -1) {
          state.teamLeaves[index] = updatedLeave;
        }
      })
      .addCase(rejectLeave.fulfilled, (state, action) => {
        const updatedLeave = action.payload.data.leave;
        const index = state.teamLeaves.findIndex((l) => l._id === updatedLeave._id);
        if (index !== -1) {
          state.teamLeaves[index] = updatedLeave;
        }
      });
  },
});

export const { clearError } = leaveSlice.actions;
export default leaveSlice.reducer;
