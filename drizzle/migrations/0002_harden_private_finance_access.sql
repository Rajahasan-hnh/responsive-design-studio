REVOKE ALL ON TABLE public.profiles, public.categories, public.transactions, public.budgets, public.savings_goals FROM anon;
CREATE OR REPLACE FUNCTION public.validate_finance_category_owner() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.category_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = NEW.category_id AND c.user_id = NEW.user_id AND c.kind = CASE WHEN TG_TABLE_NAME = 'budgets' THEN 'expense' ELSE to_jsonb(NEW)->>'type' END) THEN
    RAISE EXCEPTION 'Category not available for this account and transaction type';
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER validate_transaction_category_owner BEFORE INSERT OR UPDATE ON public.transactions FOR EACH ROW EXECUTE FUNCTION public.validate_finance_category_owner();
CREATE TRIGGER validate_budget_category_owner BEFORE INSERT OR UPDATE ON public.budgets FOR EACH ROW EXECUTE FUNCTION public.validate_finance_category_owner();