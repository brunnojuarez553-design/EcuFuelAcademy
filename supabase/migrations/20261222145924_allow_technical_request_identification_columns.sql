-- Keep mandatory ECU identification fields writable on owned received requests.
grant insert (calibration_number, hardware_number, read_tool) on public.technical_requests to authenticated;
