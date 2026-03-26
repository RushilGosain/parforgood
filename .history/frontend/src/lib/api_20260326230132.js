subscriptions: {
  my: async () => {
    const { data } = await supabase.auth.getUser();
    const user = data?.user;
    if (!user) return null;

    const { data: sub, error } = await supabase
      .from('subscriptions')
      .select('*, charities(*)')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error(error);
      return null;
    }

    return sub;
  }, // ✅ comma FIXED HERE

  updateCharity: async (body) => {
    const { data } = await supabase.auth.getUser();
    const user = data?.user;

    const { error } = await supabase
      .from('subscriptions')
      .update({
        charity_id: body.charityId,
        charity_pct: body.charityPct
      })
      .eq('user_id', user.id);

    if (error) throw error;
  }, // ✅ comma

  checkout: async ({ plan, charityPct }) => {
    console.log('Checkout clicked:', plan, charityPct);
    return { url: 'https://example.com/checkout' };
  }, // ✅ comma

      portal: async () => {
        return { url: 'https://example.com/portal' };
      } // Add a closing bracket for the object
    }
  };