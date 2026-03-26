import { supabase } from './supabase';

const getUser = async () => {
  const { data } = await supabase.auth.getUser();
  return data?.user;
};

export const api = {

  // ✅ SCORES
  scores: {
    list: async () => {
      const user = await getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('scores')
        .select('*')
        .eq('user_id', user.id) // 🔥 FIX
        .order('played_on', { ascending: false })
        .limit(5);

      if (error) {
        console.error(error);
        return [];
      }

      return data || [];
    },

    add: async (body) => {
      const user = await getUser();

      const { data, error } = await supabase
        .from('scores')
        .insert([{ ...body, user_id: user.id }]) // 🔥 FIX
        .select()
        .single();

      if (error) throw error;
      return data;
    },

    remove: async (id) => {
      const { error } = await supabase
        .from('scores')
        .delete()
        .eq('id', id);

      if (error) throw error;
    }
  },

  // ✅ WINNERS
  winners: {
    my: async () => {
      const user = await getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('winners')
        .select('*, draws(*)')
        .eq('user_id', user.id); // 🔥 FIX

      if (error) {
        console.error(error);
        return [];
      }

      return data || [];
    }
  },

  // ✅ SUBSCRIPTIONS
  subscriptions: {
    my: async () => {
      const user = await getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('subscriptions')
        .select('*, charities(*)')
        .eq('user_id', user.id) // 🔥 FIX
        .maybeSingle();

      if (error) {
        console.error(error);
        return null;
      }

      return data;
    }
  },

  // ✅ CHARITIES
  charities: {
    list: async () => {
      const { data } = await supabase.from('charities').select('*');
      return data || [];
    }
  },

  // ✅ DRAWS
  draws: {
    list: async () => {
      const { data } = await supabase.from('draws').select('*');
      return data || [];
    },

    upcoming: async () => {
      const { data } = await supabase
        .from('draws')
        .select('*')
        .eq('status', 'scheduled')
        .maybeSingle();

      return data;
    }
  }
};